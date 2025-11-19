from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import numpy as np
import pandas as pd

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 24

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# ============ MODELS ============

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    password_hash: str
    role: str = "petugas"  # admin or petugas
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = "petugas"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    role: str
    token: Optional[str] = None

class Balita(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nama: str
    umur_bulan: int
    jenis_kelamin: str  # L or P
    bb_u: float  # Berat Badan per Umur
    tb_u: float  # Tinggi Badan per Umur
    bb_tb: float  # Berat Badan per Tinggi Badan
    muac: float  # Mid-Upper Arm Circumference
    konsumsi: int  # Frekuensi konsumsi makanan
    skor_topsis: float = 0.0
    kategori: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class BalitaCreate(BaseModel):
    nama: str
    umur_bulan: int
    jenis_kelamin: str
    bb_u: float
    tb_u: float
    bb_tb: float
    muac: float
    konsumsi: int

class BalitaUpdate(BaseModel):
    nama: Optional[str] = None
    umur_bulan: Optional[int] = None
    jenis_kelamin: Optional[str] = None
    bb_u: Optional[float] = None
    tb_u: Optional[float] = None
    bb_tb: Optional[float] = None
    muac: Optional[float] = None
    konsumsi: Optional[int] = None

class BalitaResponse(BaseModel):
    id: str
    nama: str
    umur_bulan: int
    jenis_kelamin: str
    bb_u: float
    tb_u: float
    bb_tb: float
    muac: float
    konsumsi: int
    skor_topsis: float
    kategori: str
    created_at: str

class HitungResponse(BaseModel):
    message: str
    total_balita: int
    matriks_normalisasi: List[List[float]]
    bobot_entropi: List[float]
    hasil_topsis: List[dict]

class DashboardStats(BaseModel):
    total_balita: int
    gizi_baik: int
    berisiko_kurang: int
    gizi_kurang: int
    gizi_buruk: int
    rata_bb_u: float
    rata_tb_u: float
    rata_bb_tb: float
    rata_muac: float
    rata_konsumsi: float

# ============ HELPER FUNCTIONS ============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str, role: str) -> str:
    payload = {
        'user_id': user_id,
        'email': email,
        'role': role,
        'exp': datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ============ ENTROPI & TOPSIS ALGORITHMS ============

def hitung_entropi(data_matrix: np.ndarray) -> np.ndarray:
    """
    Calculate objective weights using entropy method
    Returns: array of weights
    """
    n, m = data_matrix.shape
    
    # Normalize matrix: p(i,j) = x(i,j) / sum(x(i,j))
    column_sums = data_matrix.sum(axis=0)
    # Avoid division by zero
    column_sums = np.where(column_sums == 0, 1, column_sums)
    p_matrix = data_matrix / column_sums
    
    # Calculate entropy: E(j) = -k * sum(p(i,j) * ln(p(i,j)))
    k = 1 / np.log(n)
    # Handle log(0) by replacing 0 with small value
    p_matrix_safe = np.where(p_matrix == 0, 1e-10, p_matrix)
    entropy = -k * np.sum(p_matrix_safe * np.log(p_matrix_safe), axis=0)
    
    # Calculate dispersion degree: d(j) = 1 - E(j)
    dispersion = 1 - entropy
    
    # Calculate weights: w(j) = d(j) / sum(d(j))
    weights = dispersion / dispersion.sum()
    
    return weights

def hitung_topsis(data_matrix: np.ndarray, weights: np.ndarray) -> tuple:
    """
    Calculate TOPSIS scores and rankings
    Returns: (scores, rankings, normalized_matrix)
    """
    # Normalize matrix using vector normalization
    norm_matrix = data_matrix / np.sqrt((data_matrix ** 2).sum(axis=0))
    
    # Weighted normalized matrix
    weighted_matrix = norm_matrix * weights
    
    # Ideal positive and negative solutions (all criteria are benefit type)
    ideal_positive = weighted_matrix.max(axis=0)
    ideal_negative = weighted_matrix.min(axis=0)
    
    # Calculate distances
    d_positive = np.sqrt(((weighted_matrix - ideal_positive) ** 2).sum(axis=1))
    d_negative = np.sqrt(((weighted_matrix - ideal_negative) ** 2).sum(axis=1))
    
    # Calculate preference scores
    scores = d_negative / (d_positive + d_negative)
    
    # Calculate rankings
    rankings = scores.argsort()[::-1].argsort() + 1
    
    return scores, rankings, norm_matrix.tolist()

def tentukan_kategori(skor: float) -> str:
    """
    Determine nutrition category based on TOPSIS score
    """
    if skor >= 0.80:
        return "Gizi Baik"
    elif skor >= 0.60:
        return "Berisiko Kurang"
    elif skor >= 0.40:
        return "Gizi Kurang"
    else:
        return "Gizi Buruk"

# ============ AUTH ROUTES ============

@api_router.post("/auth/register", response_model=UserResponse)
async def register(user_data: UserRegister, current_user: dict = Depends(get_current_user)):
    # Only admin can register new users
    if current_user.get('role') != 'admin':
        raise HTTPException(status_code=403, detail="Only admin can register users")
    
    # Check if email already exists
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create new user
    user = User(
        name=user_data.name,
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        role=user_data.role
    )
    
    await db.users.insert_one(user.model_dump())
    
    return UserResponse(
        id=user.id,
        name=user.name,
        email=user.email,
        role=user.role
    )

@api_router.post("/auth/login", response_model=UserResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = create_token(user['id'], user['email'], user['role'])
    
    return UserResponse(
        id=user['id'],
        name=user['name'],
        email=user['email'],
        role=user['role'],
        token=token
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user['user_id']})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return UserResponse(
        id=user['id'],
        name=user['name'],
        email=user['email'],
        role=user['role']
    )

# ============ BALITA ROUTES ============

@api_router.post("/balita", response_model=BalitaResponse)
async def create_balita(balita_data: BalitaCreate, current_user: dict = Depends(get_current_user)):
    balita = Balita(**balita_data.model_dump())
    await db.balita.insert_one(balita.model_dump())
    return balita

@api_router.get("/balita", response_model=List[BalitaResponse])
async def get_all_balita(current_user: dict = Depends(get_current_user)):
    balita_list = await db.balita.find({}, {"_id": 0}).to_list(1000)
    return balita_list

@api_router.get("/balita/{balita_id}", response_model=BalitaResponse)
async def get_balita(balita_id: str, current_user: dict = Depends(get_current_user)):
    balita = await db.balita.find_one({"id": balita_id}, {"_id": 0})
    if not balita:
        raise HTTPException(status_code=404, detail="Balita not found")
    return balita

@api_router.put("/balita/{balita_id}", response_model=BalitaResponse)
async def update_balita(balita_id: str, balita_data: BalitaUpdate, current_user: dict = Depends(get_current_user)):
    # Get existing balita
    existing = await db.balita.find_one({"id": balita_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Balita not found")
    
    # Update only provided fields
    update_data = {k: v for k, v in balita_data.model_dump().items() if v is not None}
    
    if update_data:
        await db.balita.update_one({"id": balita_id}, {"$set": update_data})
    
    # Return updated balita
    updated = await db.balita.find_one({"id": balita_id}, {"_id": 0})
    return updated

@api_router.delete("/balita/{balita_id}")
async def delete_balita(balita_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.balita.delete_one({"id": balita_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Balita not found")
    return {"message": "Balita deleted successfully"}

# ============ CALCULATION ROUTE ============

@api_router.post("/hitung", response_model=HitungResponse)
async def hitung_status_gizi(current_user: dict = Depends(get_current_user)):
    # Get all balita data
    balita_list = await db.balita.find({}, {"_id": 0}).to_list(1000)
    
    if len(balita_list) == 0:
        raise HTTPException(status_code=400, detail="No balita data available")
    
    # Create data matrix [BB/U, TB/U, BB/TB, MUAC, Konsumsi]
    data_matrix = np.array([
        [b['bb_u'], b['tb_u'], b['bb_tb'], b['muac'], b['konsumsi']]
        for b in balita_list
    ])
    
    # Calculate entropy weights
    weights = hitung_entropi(data_matrix)
    
    # Calculate TOPSIS scores
    scores, rankings, norm_matrix = hitung_topsis(data_matrix, weights)
    
    # Update database with scores and categories
    hasil = []
    for i, balita in enumerate(balita_list):
        skor = float(scores[i])
        kategori = tentukan_kategori(skor)
        ranking = int(rankings[i])
        
        await db.balita.update_one(
            {"id": balita['id']},
            {"$set": {"skor_topsis": skor, "kategori": kategori}}
        )
        
        hasil.append({
            "id": balita['id'],
            "nama": balita['nama'],
            "skor": skor,
            "kategori": kategori,
            "ranking": ranking
        })
    
    # Sort by ranking
    hasil.sort(key=lambda x: x['ranking'])
    
    return HitungResponse(
        message="Perhitungan berhasil",
        total_balita=len(balita_list),
        matriks_normalisasi=norm_matrix,
        bobot_entropi=weights.tolist(),
        hasil_topsis=hasil
    )

# ============ DASHBOARD ROUTE ============

@api_router.get("/dashboard", response_model=DashboardStats)
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    balita_list = await db.balita.find({}, {"_id": 0}).to_list(1000)
    
    if len(balita_list) == 0:
        return DashboardStats(
            total_balita=0,
            gizi_baik=0,
            berisiko_kurang=0,
            gizi_kurang=0,
            gizi_buruk=0,
            rata_bb_u=0,
            rata_tb_u=0,
            rata_bb_tb=0,
            rata_muac=0,
            rata_konsumsi=0
        )
    
    # Count by category
    kategori_count = {
        "Gizi Baik": 0,
        "Berisiko Kurang": 0,
        "Gizi Kurang": 0,
        "Gizi Buruk": 0
    }
    
    for b in balita_list:
        if b.get('kategori') in kategori_count:
            kategori_count[b['kategori']] += 1
    
    # Calculate averages
    df = pd.DataFrame(balita_list)
    
    return DashboardStats(
        total_balita=len(balita_list),
        gizi_baik=kategori_count["Gizi Baik"],
        berisiko_kurang=kategori_count["Berisiko Kurang"],
        gizi_kurang=kategori_count["Gizi Kurang"],
        gizi_buruk=kategori_count["Gizi Buruk"],
        rata_bb_u=float(df['bb_u'].mean()),
        rata_tb_u=float(df['tb_u'].mean()),
        rata_bb_tb=float(df['bb_tb'].mean()),
        rata_muac=float(df['muac'].mean()),
        rata_konsumsi=float(df['konsumsi'].mean())
    )

# ============ SEED DATA ROUTE (FOR DEVELOPMENT) ============

@api_router.post("/seed")
async def seed_data():
    # Check if data already exists
    existing_users = await db.users.count_documents({})
    if existing_users > 0:
        return {"message": "Data already exists"}
    
    # Create admin user
    admin = User(
        name="Admin Puskesmas",
        email="admin@puskesmas.com",
        password_hash=hash_password("admin123"),
        role="admin"
    )
    await db.users.insert_one(admin.model_dump())
    
    # Create petugas user
    petugas = User(
        name="Petugas Gizi",
        email="petugas@puskesmas.com",
        password_hash=hash_password("petugas123"),
        role="petugas"
    )
    await db.users.insert_one(petugas.model_dump())
    
    # Create sample balita data
    sample_balita = [
        {"nama": "Andi Pratama", "umur_bulan": 12, "jenis_kelamin": "L", "bb_u": 9.5, "tb_u": 75.0, "bb_tb": 12.7, "muac": 13.5, "konsumsi": 4},
        {"nama": "Siti Aminah", "umur_bulan": 18, "jenis_kelamin": "P", "bb_u": 10.2, "tb_u": 80.5, "bb_tb": 12.9, "muac": 14.0, "konsumsi": 5},
        {"nama": "Budi Santoso", "umur_bulan": 24, "jenis_kelamin": "L", "bb_u": 11.8, "tb_u": 85.0, "bb_tb": 13.8, "muac": 14.5, "konsumsi": 4},
        {"nama": "Dewi Lestari", "umur_bulan": 15, "jenis_kelamin": "P", "bb_u": 8.5, "tb_u": 72.0, "bb_tb": 11.8, "muac": 12.5, "konsumsi": 3},
        {"nama": "Rama Wijaya", "umur_bulan": 30, "jenis_kelamin": "L", "bb_u": 13.0, "tb_u": 90.0, "bb_tb": 14.4, "muac": 15.0, "konsumsi": 5},
        {"nama": "Putri Anggraini", "umur_bulan": 20, "jenis_kelamin": "P", "bb_u": 9.8, "tb_u": 78.0, "bb_tb": 12.6, "muac": 13.8, "konsumsi": 4},
        {"nama": "Farhan Maulana", "umur_bulan": 10, "jenis_kelamin": "L", "bb_u": 8.0, "tb_u": 70.0, "bb_tb": 11.4, "muac": 12.0, "konsumsi": 3},
        {"nama": "Zahra Kamila", "umur_bulan": 22, "jenis_kelamin": "P", "bb_u": 11.0, "tb_u": 82.0, "bb_tb": 13.4, "muac": 14.2, "konsumsi": 5},
    ]
    
    for data in sample_balita:
        balita = Balita(**data)
        await db.balita.insert_one(balita.model_dump())
    
    return {
        "message": "Seed data created successfully",
        "users": [
            {"email": "admin@puskesmas.com", "password": "admin123", "role": "admin"},
            {"email": "petugas@puskesmas.com", "password": "petugas123", "role": "petugas"}
        ],
        "balita_count": len(sample_balita)
    }

# Include router and middleware
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
