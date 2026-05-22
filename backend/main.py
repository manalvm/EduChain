from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
from sklearn.preprocessing import MinMaxScaler
from sklearn.neighbors import KNeighborsClassifier
from web3 import Web3
from eth_account.messages import encode_defunct
from dotenv import load_dotenv
import os
import json
import httpx
import time
import random
from eth_abi import encode



load_dotenv()

app = FastAPI(title="EduChain AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================
# KNN MODEL
# ============================================================
X_train = np.array([
    [100,1,30],[98,1,35],[96,1,40],[94,1,45],[92,1,50],[90,1,55],
    [88,1,60],[86,1,65],[85,1,70],[95,1,80],[93,1,90],[91,1,100],
    [84,1,90],[82,1,110],[80,1,130],[78,1,150],[76,2,100],[74,2,120],
    [72,2,140],[70,2,160],[83,1,95],[81,2,110],[79,1,170],[75,2,180],
    [69,1,120],[67,2,150],[65,2,170],[63,3,200],[61,3,220],[60,3,240],
    [68,1,130],[66,2,160],[64,3,210],[62,3,250],[60,2,180],[61,2,200],
    [65,3,260],[64,3,280],[63,3,300],[62,3,320],[61,3,350],[60,3,370],
    [60,3,400],[61,3,380],[62,3,420],[63,3,440],[60,3,460],[64,3,480],
    [59,1,100],[55,2,150],[50,2,200],[45,3,250],[40,3,300],[35,3,350],
    [30,3,400],[25,3,450],[20,3,500],[58,3,300],[48,3,380],[38,3,420],
])

y_train = [
    "Excellent","Excellent","Excellent","Excellent","Excellent","Excellent",
    "Excellent","Excellent","Excellent","Excellent","Excellent","Excellent",
    "Good","Good","Good","Good","Good","Good",
    "Good","Good","Good","Good","Good","Good",
    "Pass","Pass","Pass","Pass","Pass","Pass",
    "Pass","Pass","Pass","Pass","Pass","Pass",
    "Weak Pass","Weak Pass","Weak Pass","Weak Pass","Weak Pass","Weak Pass",
    "Weak Pass","Weak Pass","Weak Pass","Weak Pass","Weak Pass","Weak Pass",
    "Fail","Fail","Fail","Fail","Fail","Fail",
    "Fail","Fail","Fail","Fail","Fail","Fail",
]

scaler = MinMaxScaler()
X_scaled = scaler.fit_transform(X_train)
knn = KNeighborsClassifier(n_neighbors=3)
knn.fit(X_scaled, y_train)
print("KNN Model trained successfully!")

# ============================================================
# BLOCKCHAIN CONNECTION
# ============================================================
PRIVATE_KEY      = os.getenv("PRIVATE_KEY")
SEPOLIA_RPC_URL  = os.getenv("SEPOLIA_RPC_URL")
CONTRACT_ADDRESS = os.getenv("CONTRACT_ADDRESS")
PINATA_JWT       = os.getenv("PINATA_JWT")

w3 = Web3(Web3.HTTPProvider(SEPOLIA_RPC_URL))
validator_account = w3.eth.account.from_key(PRIVATE_KEY)

CONTRACT_ABI = json.loads('[{"inputs":[{"internalType":"address","name":"_validator","type":"address"}],"stateMutability":"nonpayable","type":"constructor"},{"inputs":[],"name":"ReentrancyGuardReentrantCall","type":"error"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"student","type":"address"},{"indexed":false,"internalType":"uint256","name":"failedAttempts","type":"uint256"}],"name":"AttemptFailed","type":"event"},{"anonymous":false,"inputs":[{"indexed":false,"internalType":"uint256","name":"_fromTokenId","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"_toTokenId","type":"uint256"}],"name":"BatchMetadataUpdate","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"student","type":"address"},{"indexed":true,"internalType":"uint256","name":"tokenId","type":"uint256"},{"indexed":false,"internalType":"string","name":"tokenURI","type":"string"}],"name":"CertificateMinted","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"student","type":"address"},{"indexed":false,"internalType":"uint256","name":"sessionId","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"amount","type":"uint256"}],"name":"ExamFeePaid","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"owner","type":"address"},{"indexed":false,"internalType":"uint256","name":"amount","type":"uint256"}],"name":"FundsWithdrawn","type":"event"},{"anonymous":false,"inputs":[{"indexed":false,"internalType":"uint256","name":"_tokenId","type":"uint256"}],"name":"MetadataUpdate","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"student","type":"address"},{"indexed":false,"internalType":"uint256","name":"score","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"sessionId","type":"uint256"},{"indexed":false,"internalType":"bytes32","name":"resultHash","type":"bytes32"}],"name":"ResultSubmitted","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"student","type":"address"}],"name":"StudentBanned","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"from","type":"address"},{"indexed":true,"internalType":"address","name":"to","type":"address"},{"indexed":true,"internalType":"uint256","name":"tokenId","type":"uint256"}],"name":"Transfer","type":"event"},{"inputs":[],"name":"EXAM_FEE","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"MAX_ATTEMPTS","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"MIN_SCORE","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"SESSION_TIMEOUT","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"","type":"address"},{"internalType":"uint256","name":"","type":"uint256"}],"name":"approve","outputs":[],"stateMutability":"pure","type":"function"},{"inputs":[{"internalType":"address","name":"owner","type":"address"}],"name":"balanceOf","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"student","type":"address"}],"name":"checkCertified","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"uint256","name":"tokenId","type":"uint256"}],"name":"getApproved","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"student","type":"address"}],"name":"getFailedAttempts","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"student","type":"address"}],"name":"getSessionId","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"student","type":"address"}],"name":"getStudent","outputs":[{"internalType":"uint256","name":"score","type":"uint256"},{"internalType":"bool","name":"certified","type":"bool"},{"internalType":"bool","name":"banned","type":"bool"},{"internalType":"bool","name":"paid","type":"bool"},{"internalType":"uint256","name":"failedAttempts","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"student","type":"address"}],"name":"hasPaid","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"owner","type":"address"},{"internalType":"address","name":"operator","type":"address"}],"name":"isApprovedForAll","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"student","type":"address"}],"name":"isBanned","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"name","outputs":[{"internalType":"string","name":"","type":"string"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"owner","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"uint256","name":"tokenId","type":"uint256"}],"name":"ownerOf","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"payExamFee","outputs":[],"stateMutability":"payable","type":"function"},{"inputs":[{"internalType":"address","name":"","type":"address"},{"internalType":"bool","name":"","type":"bool"}],"name":"setApprovalForAll","outputs":[],"stateMutability":"pure","type":"function"},{"inputs":[{"internalType":"address","name":"","type":"address"}],"name":"studentTokenId","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"","type":"address"}],"name":"students","outputs":[{"internalType":"bool","name":"hasPaid","type":"bool"},{"internalType":"bool","name":"activeSession","type":"bool"},{"internalType":"bool","name":"isCertified","type":"bool"},{"internalType":"bool","name":"isBanned","type":"bool"},{"internalType":"uint256","name":"failedAttempts","type":"uint256"},{"internalType":"uint256","name":"currentSessionId","type":"uint256"},{"internalType":"uint256","name":"sessionStartTime","type":"uint256"},{"internalType":"uint256","name":"score","type":"uint256"},{"internalType":"bytes32","name":"resultHash","type":"bytes32"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"student","type":"address"},{"internalType":"uint256","name":"sessionId","type":"uint256"},{"internalType":"uint256","name":"score","type":"uint256"},{"internalType":"bytes32","name":"resultHash","type":"bytes32"},{"internalType":"bytes","name":"signature","type":"bytes"},{"internalType":"string","name":"tokenURI","type":"string"}],"name":"submitResult","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"bytes4","name":"interfaceId","type":"bytes4"}],"name":"supportsInterface","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"symbol","outputs":[{"internalType":"string","name":"","type":"string"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"uint256","name":"tokenId","type":"uint256"}],"name":"tokenURI","outputs":[{"internalType":"string","name":"","type":"string"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"","type":"address"},{"internalType":"address","name":"","type":"address"},{"internalType":"uint256","name":"","type":"uint256"}],"name":"transferFrom","outputs":[],"stateMutability":"pure","type":"function"},{"inputs":[{"internalType":"uint256","name":"","type":"uint256"}],"name":"usedSessions","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"validator","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"withdraw","outputs":[],"stateMutability":"nonpayable","type":"function"}]')

contract = w3.eth.contract(
    address=Web3.to_checksum_address(CONTRACT_ADDRESS),
    abi=CONTRACT_ABI
)

# ============================================================
# SESSION STORE (in-memory)
# ============================================================
sessions = {}

ALL_QUESTIONS = [
    {"id":1,"question":"What is a Smart Contract?","options":["A legal document","Self-executing code on blockchain","A type of cryptocurrency","A database"],"correct":1},
    {"id":2,"question":"What does ERC-721 represent?","options":["Fungible tokens","Smart contract standard","Non-fungible tokens","Ethereum consensus"],"correct":2},
    {"id":3,"question":"What is ReentrancyGuard used for?","options":["Speed up transactions","Prevent reentrancy attacks","Reduce gas fees","Store data on IPFS"],"correct":1},
    {"id":4,"question":"What is IPFS used for?","options":["Mining blocks","Executing contracts","Decentralized file storage","Validating transactions"],"correct":2},
    {"id":5,"question":"What does 'immutable' mean in Solidity?","options":["Variable changes anytime","Set once at deployment","Variable is public","Deleted after use"],"correct":1},
    {"id":6,"question":"What is a Soulbound NFT?","options":["High value NFT","Tradeable NFT","Non-transferable NFT","IPFS-stored NFT"],"correct":2},
    {"id":7,"question":"What does 'gas' refer to in Ethereum?","options":["Network speed","Transaction fee","Storage size","Number of validators"],"correct":1},
    {"id":8,"question":"What is the CEI pattern?","options":["Prevent reentrancy","Reduce gas","Frontend pattern","NFT standard"],"correct":0},
    {"id":9,"question":"What does MetaMask do?","options":["Mines Ethereum","Stores NFTs","Crypto wallet and dApp browser","Writes contracts"],"correct":2},
    {"id":10,"question":"What is a blockchain?","options":["Centralized database","Distributed immutable ledger","Programming language","Wallet type"],"correct":1},
    {"id":11,"question":"What does ERC-20 represent?","options":["Non-fungible tokens","Smart contract wallets","Fungible tokens","Decentralized exchanges"],"correct":2},
    {"id":12,"question":"What is Solidity?","options":["A blockchain network","A cryptocurrency","Smart contract language","Consensus algorithm"],"correct":2},
    {"id":13,"question":"What is Proof of Stake?","options":["Token standard","Consensus using staked ETH","Smart contract pattern","NFT type"],"correct":1},
    {"id":14,"question":"What is a private key?","options":["Public identifier","Secret key to sign transactions","Contract address","Network protocol"],"correct":1},
    {"id":15,"question":"What does 'view' mean in Solidity?","options":["Modifies state","Receives ETH","Reads state only","Emits events"],"correct":2},
    {"id":16,"question":"What does DeFi stand for?","options":["Defined Finance","Digital Fiat","Decentralized Finance","Distributed Fees"],"correct":2},
    {"id":17,"question":"What is a genesis block?","options":["Last block","Special NFT block","First block in chain","Empty block"],"correct":2},
    {"id":18,"question":"What is Hardhat used for?","options":["NFT artwork","Ethereum dev framework","IPFS storage","Creating wallets"],"correct":1},
    {"id":19,"question":"What does 'mapping' do in Solidity?","options":["Creates maps","Links keys to values","Draws diagrams","Connects to IPFS"],"correct":1},
    {"id":20,"question":"What is Sepolia?","options":["Mainnet blockchain","Solidity function","Ethereum test network","NFT type"],"correct":2},
    {"id":21,"question":"What is keccak256?","options":["Encryption algorithm","Cryptographic hash function","Digital signature","Random number generator"],"correct":1},
    {"id":22,"question":"What is a replay attack?","options":["Reusing valid transaction on another network","Slow fund drain","MetaMask phishing","NFT royalty exploit"],"correct":0},
    {"id":23,"question":"What does 'payable' do in Solidity?","options":["Emits events","Allows function to receive ETH","Restricts to owner","Prevents reentrancy"],"correct":1},
    {"id":24,"question":"What is ECDSA?","options":["Encryption standard","Digital signature algorithm","Hash function","Consensus mechanism"],"correct":1},
    {"id":25,"question":"What is msg.sender in Solidity?","options":["Contract address","Deployer address","Address that called function","Validator address"],"correct":2},
    {"id":26,"question":"What is a flash loan attack?","options":["Slow fund drain","Single-transaction large borrow to manipulate","MetaMask attack","NFT duplication"],"correct":1},
    {"id":27,"question":"What does 'require()' do?","options":["Declares variable","Emits event","Validates condition and reverts if false","Transfers ETH"],"correct":2},
    {"id":28,"question":"What is Pinata used for?","options":["Deploy contracts","Upload files to IPFS","Create NFT art","Run Ethereum nodes"],"correct":1},
    {"id":29,"question":"What is EVM?","options":["Ethereum Validation Module","Sandboxed environment for smart contracts","External Value Measurement","Encrypted Voting Mechanism"],"correct":1},
    {"id":30,"question":"What does 'calldata' mean?","options":["Permanent on-chain data","Read-only cheaper external data","Modifiable function data","Encrypted data"],"correct":1},
    {"id":31,"question":"What is front-running?","options":["Deploy before competitors","Insert transaction with higher gas to execute first","Mine blocks faster","Exploit contract bugs"],"correct":1},
    {"id":32,"question":"What is NatSpec?","options":["Gas optimization","Human-readable contract documentation","Encrypt parameters","Restrict internal functions"],"correct":1},
    {"id":33,"question":"What does 'bytes32' vs 'string' save?","options":["More readable","Fixed-size cheaper in gas","Better security","Easier to debug"],"correct":1},
    {"id":34,"question":"What is a session in EduChain?","options":["User login","Unique exam attempt with ID and timeout","Database record","Frontend state"],"correct":1},
    {"id":35,"question":"Why store resultHash on-chain?","options":["Store score directly","Cryptographic proof linking AI results to blockchain","Identify validator","Track token ID"],"correct":1},
    {"id":36,"question":"What does MinMaxScaler do in AI?","options":["Converts to grades","Normalizes features 0-1 range","Trains neural network","Encrypts results"],"correct":1},
    {"id":37,"question":"What is KNN classifier?","options":["Deep learning model","Classifies based on nearest training examples","Rule-based system","Random forest"],"correct":1},
    {"id":38,"question":"Why use off-chain AI?","options":["Solidity lacks math","On-chain computation expensive and limited","Blockchain can't store data","MetaMask blocks it"],"correct":1},
    {"id":39,"question":"What happens after 3 failed attempts?","options":["Account deleted","Wallet permanently banned on-chain","Score reset","ETH refunded"],"correct":1},
    {"id":40,"question":"What is Soulbound NFT used for in EduChain?","options":["Trading certificates","Non-transferable academic proof","Earning rewards","Governance voting"],"correct":1},
    {"id":41,"question":"What is the validator role?","options":["Mine ETH","Sign and submit verified results","Design UI","Store in database"],"correct":1},
    {"id":42,"question":"What prevents double certification?","options":["Frontend blocks it","AI rejects duplicates","notCertified modifier reverts","MetaMask limits"],"correct":2},
    {"id":43,"question":"What is 51% attack?","options":["51 validators steal NFTs","Attacker controls 50%+ hash power","Contract bug","Frontend attack"],"correct":1},
    {"id":44,"question":"What is difference between memory and storage?","options":["Memory permanent","Storage permanent on-chain memory temporary","Both identical","Memory for mappings"],"correct":1},
    {"id":45,"question":"What does payExamFee() do?","options":["Mint NFT","Pay gas fees","Register student and start exam session","Transfer certificate"],"correct":2},
    {"id":46,"question":"What prevents replay attacks in EduChain?","options":["Frontend validation","sessionId used once then marked as used","AI validation","MetaMask protection"],"correct":1},
    {"id":47,"question":"What is nonReentrant modifier?","options":["Prevents recursive calls","Restricts to owner","Allows ETH receive","Makes view-only"],"correct":0},
    {"id":48,"question":"What is IPFS hash?","options":["Random number","Content-addressed unique file identifier","Blockchain address","Private key"],"correct":1},
    {"id":49,"question":"What does emit do in Solidity?","options":["Sends ETH","Triggers event log on blockchain","Creates NFT","Calls external contract"],"correct":1},
    {"id":50,"question":"What is the exam fee in EduChain?","options":["0.001 ETH","0.1 ETH","0.01 ETH","Free"],"correct":2},
]

# ============================================================
# INPUT MODELS
# ============================================================
class StartExamInput(BaseModel):
    studentAddress: str

class SubmitAnswersInput(BaseModel):
    studentAddress: str
    sessionId: int
    answers: list[int]
    completionTime: float

# ============================================================
# IPFS UPLOAD
# ============================================================
async def upload_to_ipfs(student_address: str, score: int, attempts: int, feedback: str) -> str:
    metadata = {
        "name": f"EduChain Certificate #{student_address[:6]}",
        "description": "Blockchain Fundamentals Certificate — EduChain AI Assessment Platform",
        "image": "ipfs://QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
        "external_url": f"https://sepolia.etherscan.io/address/{student_address}",
        "attributes": [
            {"trait_type": "Score",       "value": f"{score}%"},
            {"trait_type": "Attempts",    "value": str(attempts)},
            {"trait_type": "Network",     "value": "Sepolia Testnet"},
            {"trait_type": "Standard",    "value": "ERC-721 Soulbound"},
            {"trait_type": "Issued By",   "value": "EduChain AI"},
            {"trait_type": "AI Feedback", "value": feedback},
            {"trait_type": "Date",        "value": "2026"},
        ]
    }
    headers = {
        "Authorization": f"Bearer {PINATA_JWT}",
        "Content-Type": "application/json",
    }
    body = {
        "pinataContent": metadata,
        "pinataMetadata": {"name": f"EduChain-{student_address[:8]}.json"}
    }
    async with httpx.AsyncClient(timeout=15.0) as client:
        response = await client.post(
            "https://api.pinata.cloud/pinning/pinJSONToIPFS",
            headers=headers,
            json=body,
        )
        response.raise_for_status()
        data = response.json()
        if "IpfsHash" not in data:
            raise ValueError(f"Pinata returned no IpfsHash: {data}")
        return f"ipfs://{data['IpfsHash']}"

# ============================================================
# AI ANALYZER
# ============================================================
def analyze_performance(score: float, attempts: int, completion_time: float):
    if score < 60:
        knn_level = "Fail"
    else:
        input_data = scaler.transform([[score, attempts, completion_time]])
        knn_level = knn.predict(input_data)[0]

    attempt_scores = {1: 100, 2: 65, 3: 35}
    attempt_bonus = attempt_scores.get(attempts, 0)

    if completion_time < 60:       time_bonus = 100
    elif completion_time < 120:    time_bonus = 85
    elif completion_time < 180:    time_bonus = 70
    elif completion_time < 300:    time_bonus = 50
    else:                          time_bonus = 30

    norm = MinMaxScaler()
    norm.fit([[0, 0, 0], [100, 100, 100]])
    normalized = norm.transform([[score, attempt_bonus, time_bonus]])[0]
    ai_score = round(normalized[0] * 60 + normalized[1] * 25 + normalized[2] * 15, 2)

    passed = score >= 60

    if not passed:
        feedback = f"Your score of {int(score)}% is below 60%. Review blockchain fundamentals and try again!"
    elif knn_level == "Excellent":
        feedback = f"Outstanding! {int(score)}% in {int(completion_time)}s. Excellent mastery of blockchain concepts."
    elif knn_level == "Good":
        feedback = f"Good job! {int(score)}% in {int(completion_time)}s. Solid understanding of blockchain."
    elif knn_level == "Pass":
        feedback = f"You passed with {int(score)}% in {attempts} attempt(s). Consider reviewing missed topics."
    else:
        feedback = f"You passed with {int(score)}%, but there is room for improvement. Focus on speed and accuracy."

    return {
        "ai_score":         ai_score,
        "performance_level": knn_level,
        "feedback":         feedback,
        "passed":           passed,
    }

# ============================================================
# ENDPOINTS
# ============================================================

@app.get("/")
def root():
    return {"message": "EduChain AI Backend ✅"}

# ── 1. Start Exam ─────────────────────────────────────────
@app.post("/start-exam")
def start_exam(data: StartExamInput):
    student = Web3.to_checksum_address(data.studentAddress)
    print(f">>> Student: {student}")
    print(f">>> Validator: {validator_account.address}")

    is_banned = contract.functions.isBanned(student).call()
    if is_banned:
        raise HTTPException(status_code=403, detail="Student is banned")

    has_paid = contract.functions.hasPaid(student).call()
    if not has_paid:
        raise HTTPException(status_code=402, detail="Student has not paid exam fee")

    session_id = contract.functions.getSessionId(student).call()

   
    if session_id in sessions:
        del sessions[session_id]

    selected = random.sample(ALL_QUESTIONS, 10)
    questions_for_frontend = [
        {
            "id": q["id"],
            "question": q["question"],
            "options": q["options"],
            
        }
        for q in selected
    ]

    sessions[session_id] = {
        "studentAddress": student,
        "questions":      selected,   # includes correct answers — server only
        "timestamp":      time.time(),
        "submitted":      False,
    }

    return {
        "sessionId": session_id,
        "questions": questions_for_frontend,
    }

# ── 2. Submit Answers ─────────────────────────────────────
@app.post("/submit-answers")
async def submit_answers(data: SubmitAnswersInput):
    student    = Web3.to_checksum_address(data.studentAddress)
    session_id = data.sessionId

    # ── Validate session ──────────────────────────────────
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found. Please start a new exam.")

    session = sessions[session_id]

    if session["submitted"]:
        raise HTTPException(status_code=400, detail="Session already submitted")

    if session["studentAddress"] != student:
        raise HTTPException(status_code=403, detail="Invalid student address for this session")

    # Timeout: 30 minutes
    if time.time() - session["timestamp"] > 1800:
        del sessions[session_id]
        raise HTTPException(status_code=408, detail="Session expired. Please pay the fee and start again.")

    # Mark submitted immediately to prevent double submission
    sessions[session_id]["submitted"] = True

    # ── Grade on backend ──────────────────────────────────
    questions = session["questions"]
    correct_count = sum(
        1 for i, q in enumerate(questions)
        if i < len(data.answers) and data.answers[i] == q["correct"]
    )
    score = round((correct_count / len(questions)) * 100)

    failed_before = contract.functions.getFailedAttempts(student).call()
    attempts = int(failed_before) + 1

    # ── AI Analysis ───────────────────────────────────────
    ai_result = analyze_performance(score, attempts, data.completionTime)

    # ── Create result hash ────────────────────────────────
    result_hash = Web3.keccak(
        text=f"{student}-{score}-{session_id}-{int(time.time())}"
    )

    from eth_abi.packed import encode_packed

    message_hash = Web3.keccak(
    encode_packed(
        ["address", "uint256", "uint256", "bytes32"],
        [
            student,
            int(session_id),
            int(score),
            result_hash,
        ],
    )
)
      

    msg    = encode_defunct(primitive=message_hash)
    signed = w3.eth.account.sign_message(msg, private_key=PRIVATE_KEY)
    signature = signed.signature.hex()

    # ── Upload to IPFS (only if passed) ──────────────────
    token_uri = ""
    if ai_result["passed"]:
        try:
            token_uri = await upload_to_ipfs(
                student_address=student,
                score=score,
                attempts=attempts,
                feedback=ai_result["feedback"],
            )
        except Exception as ipfs_err:
            
            sessions[session_id]["submitted"] = False  
            raise HTTPException(
                status_code=502,
                detail=f"IPFS upload failed: {str(ipfs_err)}. Please try submitting again."
            )

    # ── Submit to blockchain ──────────────────────────────
    try:
        tx = contract.functions.submitResult(
            student,
            session_id,
            score,
            result_hash,
            bytes.fromhex(signature.replace("0x", "")),
            token_uri,
        ).build_transaction({
            "from":     validator_account.address,
            "nonce":    w3.eth.get_transaction_count(validator_account.address),
            "gas":      400000,
            "gasPrice": w3.eth.gas_price,
        })

        signed_tx = w3.eth.account.sign_transaction(tx, PRIVATE_KEY)
        tx_hash   = w3.eth.send_raw_transaction(signed_tx.raw_transaction)
        receipt   = w3.eth.wait_for_transaction_receipt(tx_hash)

        return {
            "success":           True,
            "score":             score,
            "correct":           correct_count,
            "total":             len(questions),
            "tx_hash":           tx_hash.hex(),
            "passed":            ai_result["passed"],
            "ai_score":          ai_result["ai_score"],
            "performance_level": ai_result["performance_level"],
            "feedback":          ai_result["feedback"],
            "token_uri":         token_uri,
        }

    except Exception as e:
       
        return {
            "success":           False,
            "score":             score,
            "correct":           correct_count,
            "total":             len(questions),
            "passed":            ai_result["passed"],
            "ai_score":          ai_result["ai_score"],
            "performance_level": ai_result["performance_level"],
            "feedback":          ai_result["feedback"],
            "token_uri":         token_uri,
            "error":             str(e),
        }

# ── 3. Check Status ───────────────────────────────────────
@app.get("/status/{student_address}")
def get_status(student_address: str):
    try:
        student = Web3.to_checksum_address(student_address)
        result  = contract.functions.getStudent(student).call()
        return {
            "score":          result[0],
            "certified":      result[1],
            "banned":         result[2],
            "paid":           result[3],
            "failedAttempts": result[4],
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
