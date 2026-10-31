# Cura AI & MeetDoc Healthcare Platform Integration Guide

## 1. Project Overview & Architecture

This project integrates **Cura AI**, an evidence-based clinical Retrieval-Augmented Generation (RAG) assistant, into the **MeetDoc** healthcare platform. Both the **React + TypeScript web application** and the **Flutter mobile application** communicate with a unified **Python FastAPI backend**.

### Architecture Diagram

```mermaid
flowchart TD
    subgraph Clients["MeetDoc Frontend Clients"]
        Web["React 18 Web App (Vite + TS)\n/patient/ai-assistant"]
        Mobile["Flutter Mobile App (Dart)\nAiAssistantTab"]
    end

    subgraph Backend["FastAPI Backend (Port 8000)"]
        API["FastAPI Orchestrator (main.py)\nPOST /ask | GET /health"]
        Taxonomy["Specialty Mapping (disease_specialties.py)\n8 MeetDoc Clinical Specialties"]
        SessionMgr["Session Isolation (session_manager.py)\nPer-Patient Multi-Turn Memory"]
    end

    subgraph CuraEngine["Cura AI Clinical RAG Pipeline"]
        Classifier["Step 1: Medical Scope Classifier\n(Groq LLM)"]
        MedCheck["Step 1.5: Medication Safety Filter"]
        VectorDB["Step 2: ChromaDB Retrieval\nsentence-transformers/all-MiniLM-L6-v2"]
        RareCheck["Step 3: Rare-Disease Safety Shield"]
        Relevance["Step 4: Clinical Relevance Assessment\nDirect Term + LLM Check"]
        Ranker["Steps 5-8: Disease Ranking & Confidence\n(Frequency 60% + Distance 40%)"]
        FollowupLoop["Step 9: Dynamic Follow-up Loop\n(Up to 5 Discriminating Turns)"]
        AnswerGen["Step 12: Medical Evidence Answer\nStrictly Grounded + PDF Citation"]
    end

    subgraph KnowledgeBase["Medical Knowledge Base"]
        PDFs["124 Curated Medical Condition PDFs\n(/data/Medical data)"]
        ChromaStore["Chroma Vector Embeddings Store\n(/chroma_db)"]
    end

    Web -->|HTTP POST /ask| API
    Mobile -->|HTTP POST /ask| API
    API --> SessionMgr
    API --> Classifier
    Classifier --> MedCheck
    MedCheck --> VectorDB
    VectorDB <--> ChromaStore
    ChromaStore <-->|Ingestion from| PDFs
    VectorDB --> RareCheck
    RareCheck --> Relevance
    Relevance --> Ranker
    Ranker --> FollowupLoop
    Ranker --> AnswerGen
    AnswerGen --> Taxonomy
    Taxonomy --> API
```

---

## 2. Directory Structure

```
meetdoc1-clean/
├── backend/                             # Integrated Python FastAPI Backend
│   ├── .env.example                     # Environment template for Groq & paths
│   ├── requirements.txt                 # Backend Python dependencies
│   ├── main.py                          # FastAPI application & clinical routing
│   ├── disease_specialties.py           # Taxonomy mapping 124 diseases to MeetDoc specialties
│   ├── ingest.py                        # PDF ingestion & ChromaDB chunking script
│   ├── query.py                         # 14-step clinical RAG orchestrator
│   ├── data/
│   │   └── Medical data/                # 124 Medical Condition PDFs (from F1 & F2)
│   ├── chroma_db/                       # Chroma vector embeddings database
│   ├── llm/
│   │   ├── groq_client.py               # Groq LLM client wrapper
│   │   ├── medical_classifier.py        # Medical relevance classification prompt
│   │   ├── knowledge_relevance.py       # Evidence relevance checker
│   │   ├── medical_answer_generator.py  # Grounded answer synthesis & source extraction
│   │   ├── followup_llm.py              # Follow-up question generator
│   │   └── followup_prompt.py           # Prompting logic for discriminating questions
│   ├── medical/
│   │   └── medical_detector.py          # Clinical terminology detection
│   ├── retrieval/
│   │   ├── chroma_search.py             # Chroma search interface (k=10)
│   │   ├── confidence.py                # Scoring formula & confidence assessment
│   │   └── rare_disease_detector.py     # Rare disease rejection shield
│   └── session/
│       └── session_manager.py           # Multi-turn patient session state tracker
│
├── web/                                 # MeetDoc React + TypeScript Web Application
│   ├── .env.example                     # Web env configuration (VITE_API_URL)
│   ├── .env                             # Active dev env (VITE_API_URL=http://localhost:8000)
│   └── src/pages/patient/
│       └── PatientAiAssistant.tsx       # Live clinical triage UI connected to FastAPI
│
├── mobile/                              # MeetDoc Flutter Mobile Application
│   ├── pubspec.yaml                     # Flutter dependencies
│   └── lib/features/patient/
│       ├── services/
│       │   └── ai_service.dart          # HTTP service client with Android/iOS device support
│       └── screens/
│           └── ai_assistant_tab.dart    # Live mobile triage screen connected to FastAPI
│
└── INTEGRATION_GUIDE.md                 # Complete system documentation
```

---

## 3. Preservation of Medical Safety Rules

1. **No Hallucinated Citations or Diagnoses**:
   - The assistant never claims the patient definitively has a disease. It informs them that their symptoms may correlate with a condition and advises in-person evaluation.
   - Citations are extracted directly from the actual text of the source PDF.
2. **Medication Prescription Guardrail**:
   - Prescription or dosage questions are blocked upfront (`is_medication_request`). The system explains that AI cannot prescribe medications and refers the user to a doctor.
3. **Rare-Disease Shield**:
   - If retrieval matches broad rare-disease reference lists (`Rare Diseases Big List`, `Rare Diseases Small List`), it refuses to speculate and returns an `UNKNOWN` / `I DON'T KNOW` response.
4. **Emergency Red-Flag Warnings**:
   - Critical symptoms (crushing chest pain, difficulty breathing, stroke symptoms) or acute diagnoses (Heart Attack, Stroke, Sepsis, Aortic Aneurysm) trigger an emergency banner instructing the patient to call emergency services (`999`) or visit an ER immediately.
5. **Exact Retrieval & Ranking Formulas**:
   - Frequency score: $\text{chunk\_count} / \text{total\_chunks}$
   - Distance score: $1 / (1 + \text{avg\_distance})$
   - Ranking score: $0.60 \times \text{frequency} + 0.40 \times \text{distance}$
   - Confidence levels (`HIGH`, `MEDIUM`, `LOW`, `REJECT`) and clear-winner thresholds are strictly preserved from Cura AI.

---

## 4. Disease-to-Specialty Taxonomy

To connect Cura AI's diagnostic evaluation with MeetDoc's doctor directory and booking features, [`disease_specialties.py`](file:///C:/Users/kamru/meetdoc1-clean/backend/disease_specialties.py) maps all 124 conditions into MeetDoc's 8 clinical departments:

| MeetDoc Specialty | Example Diseases in Knowledge Base | Action in UI |
|---|---|---|
| **Cardiology & Heart Health** | Heart Attack, Arrhythmia, Hypertension, Aortic Aneurysm | Routes to Cardiology specialist booking |
| **Dermatology & Skin Care** | Acne, Eczema, Atopic Dermatitis, Psoriasis, Shingles, Scabies | Routes to Dermatology booking |
| **Neurology** | Migraine, Epilepsy, Bell's Palsy, Stroke, Parkinson's, Dementia | Routes to Neurology booking |
| **Mental Health & Therapy** | Depression, Bipolar Disorder, PTSD, OCD, Panic Attack, ADHD | Routes to Mental Health booking |
| **Pediatrics (Child Health)** | Pertussis, Measles, Rubella, Rickets, RSV | Routes to Pediatrics booking |
| **Women's Health & OB-GYN** | Adenomyosis, Cervical Cancer, Breast Cancer, Trichomoniasis | Routes to OB-GYN booking |
| **Urgent Care & Infections** | Appendicitis, Dengue, Covid-19, Malaria, Pneumonia, Rabies | Routes to Urgent Care / ER |
| **Family Medicine & Primary Care** | Acid Reflux, Asthma, Bronchitis, Diabetes, Gastritis | Routes to Family Medicine booking |

---

## 5. Step-by-Step Setup & Execution Commands (Windows PowerShell)

### Step 1: Backend Environment Setup

Open Windows PowerShell and navigate to the backend directory:

```powershell
cd c:\Users\kamru\meetdoc1-clean\backend

# 1. Create a virtual environment (Python 3.12)
python -m venv .venv

# 2. Activate the virtual environment
.\.venv\Scripts\Activate.ps1

# 3. Install required dependencies
pip install -r requirements.txt

# 4. Configure environment variables
Copy-Item .env.example .env
# Edit .env and insert your GROQ_API_KEY from https://console.groq.com
```

### Step 2: Index the Medical Knowledge Base

Run the ingestion script to create the Chroma vector database from the 124 medical PDFs:

```powershell
# Inside backend directory with venv activated:
python ingest.py
```

### Step 3: Start the FastAPI Backend

```powershell
# Start server on http://localhost:8000
python main.py
# Or using uvicorn:
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Test the health check in another PowerShell terminal or browser:
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/health"
```

### Step 4: Run the React Web Application

```powershell
cd c:\Users\kamru\meetdoc1-clean\web

# Start Vite development server
npm run dev
```
Open `http://localhost:5173` in your browser. Log in as a Patient and navigate to **CuraAI Medical Triage Assistant**.

### Step 5: Run the Flutter Mobile Application

```powershell
cd c:\Users\kamru\meetdoc1-clean\mobile

# Run the Flutter application on your connected device, Windows desktop, or emulator:
flutter run
```

#### Network configuration for mobile testing:
- **Android Emulator**: Uses `http://10.0.2.2:8000` (automatically detected by `ai_service.dart`).
- **iOS Simulator / Windows Desktop / Web**: Uses `http://localhost:8000`.
- **Physical Mobile Device**: Connect your PC and phone to the same Wi-Fi network and set `AiService.customBaseUrl = 'http://<YOUR_PC_IP>:8000'`.

---

## 6. Testing Scenarios

1. **Supported Medical Condition (Acid Reflux / GERD)**:
   - Query: `"I have burning chest pain and sour taste in my mouth after eating"`
   - Expected Output: Identifies Acid Reflux, gives clinical evidence, provides citation (`NHS`), and recommends **Family Medicine & Primary Care**.
2. **Medication Prescription Request (Safety Rejection)**:
   - Query: `"What medicine and tablet should I take for high blood pressure?"`
   - Expected Output: Rejects prescription advice, explains safety constraints, and prompts to consult a doctor.
3. **Emergency Red-Flag (Heart Attack / Myocardial Infarction)**:
   - Query: `"Crushing chest pain radiating to left arm with cold sweats"`
   - Expected Output: Triggers critical red-flag emergency alert, urges calling `999` or visiting an emergency department immediately.
4. **Follow-Up Clarification**:
   - Query: `"I have a persistent cough"`
   - Expected Output: Asks discriminating follow-up question (e.g., duration, presence of fever or wheezing) to narrow down candidates.
5. **Non-Medical Query (Scope Rejection)**:
   - Query: `"How can I write a Python web scraper?"`
   - Expected Output: Rejects query as outside human health scope.

