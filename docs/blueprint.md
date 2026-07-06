# UTBK-SNBT Exam Blueprint (Kisi-Kisi Resmi)

This document outlines the official structure, syllabus, and question format standards for the UTBK-SNBT tryout system. It serves as a reference for content developers and database seeders.

---

## 1. Exam Structure & Timing

The UTBK-SNBT exam consists of two core components: **Tes Potensi Skolastik (TPS)** and **Tes Literasi**, totaling **7 subtests** with **160 questions** to be completed in **195 minutes**.

| Component | Subtest | Total Questions | Duration | Focus Area |
|---|---|:---:|:---:|---|
| **TPS** | 1. Penalaran Umum (PU) | 30 | 30 mins | Inductive, deductive, & quantitative reasoning |
| | 2. Pengetahuan & Pemahaman Umum (PPU) | 20 | 15 mins | Vocabulary, contextual meaning, word relationships |
| | 3. Pemahaman Bacaan & Menulis (PBM) | 20 | 25 mins | Spelling, grammar, sentence structure, editing |
| | 4. Pengetahuan Kuantitatif (PK) | 20 | 20 mins | Mathematical concepts & basic algebra |
| **Literasi** | 5. Literasi dalam Bahasa Indonesia | 30 | 45 mins | Text comprehension, analysis, and synthesis |
| | 6. Literasi dalam Bahasa Inggris | 20 | 30 mins | Reading comprehension, tone, and inference |
| | 7. Penalaran Matematika (PM) | 20 | 30 mins | Applying math concepts in real-world scenarios |
| **Total** | **7 Subtests** | **160** | **195 mins** | |

---

## 2. Subtest Syllabus & Details

### Tes Potensi Skolastik (TPS)
*   **Penalaran Umum (PU)**: Measures cognitive problem-solving capabilities. It includes analyzing tables/graphs, logic sequences, and basic numerical deductions.
*   **Pengetahuan & Pemahaman Umum (PPU)**: Focuses on verbal comprehension, synonyms, antonyms, idiom usage, reading comprehension, and basic general knowledge.
*   **Pemahaman Bacaan & Menulis (PBM)**: Evaluates language literacy, writing skills, conjunctions, punctuation marks, word spelling (PUEBI/KBBI standard), and paragraph coherence.
*   **Pengetahuan Kuantitatif (PK)**: Focuses on abstract mathematics knowledge (sets, equations, geometry, basic statistics, logic arithmetic).

### Tes Literasi
*   **Literasi Bahasa Indonesia & Inggris**: Focuses on deep reading comprehension of passages. Requires students to extract main arguments, evaluate supporting details, detect author tone, and draw inferences from academic/opinion texts.
*   **Penalaran Matematika (PM)**: Focuses on contextual problem solving (word problems) applying algebra, geometry, probability, and arithmetic in real-life simulations (financial calculations, physics scenarios, everyday logic).

---

## 3. Question Formats (Model Soal)

UTBK utilizes **three distinct question formats**. Our database model supports these dynamically via the `type` column in the `questions` table:

### Format A: Pilihan Ganda (Single Choice)
*   **Type value in DB**: `pilihan_ganda`
*   **Format**: Traditional 5-option multiple choice (A, B, C, D, E).
*   **Answer structure**: Strict letter string (`"A"`, `"B"`, `"C"`, `"D"`, or `"E"`).

### Format B: Pilihan Ganda Kompleks (Complex Matrix)
*   **Type value in DB**: `pilihan_kompleks`
*   **Format**: A statement list where the user must select **Benar (True) / Salah (False)** or **Ya (Yes) / Tidak (No)** for each statement.
*   **Answer structure**: JSON string mapping statement indices to their correct labels:
    ```json
    {
      "1": "Benar",
      "2": "Salah",
      "3": "Benar"
    }
    ```

### Format C: Isian Singkat (Short Answer)
*   **Type value in DB**: `isian_singkat`
*   **Format**: A text input box where the user must type the short answer. Usually restricted to numeric results or a single word (no essays).
*   **Answer structure**: Plain text string representing the exact match:
    ```text
    154
    ```

---

## 4. Scoring Regulations & IRT Standard

Official UTBK scoring does not use simple CTT (Classical Test Theory - summing correct answers), but employs **Item Response Theory (IRT)**. 

### A. The IRT Scoring Model
IRT evaluates each question based on its **difficulty** and **discrimination power** relative to the entire population of test-takers.

For a student $i$ with latent ability level $\theta_i$ (where $\theta$ typically ranges from $-3.0$ to $+3.0$), the probability of answering question $j$ correctly is calculated using the **3-Parameter Logistic (3PL) Model**:

$$P(X_{ij} = 1 \mid \theta_i) = c_j + \frac{1 - c_j}{1 + e^{-a_j (\theta_i - b_j)}}$$

Where:
*   **$b_j$ (Difficulty Parameter)**: The difficulty of question $j$. A higher $b_j$ means only high-ability students answer it correctly. Harder questions carry significantly higher weight.
*   **$a_j$ (Discrimination Parameter)**: The power of question $j$ to distinguish between high-ability and low-ability students.
*   **$c_j$ (Guessing Parameter)**: The probability that a low-ability student gets the question correct by random guessing.
*   **$e$**: The mathematical constant (Euler's number $\approx 2.718$).

---

### B. IRT Calculations by Question Type

The type of question alters the parameters used in the probability model:

#### 1. Pilihan Ganda (Single Choice)
*   **Grading**: Dichotomous (Correct = `1`, Wrong/Unanswered = `0`).
*   **Guessing Parameter ($c_j$)**: Since there are 5 options (A–E), the random guessing probability is high, typically set as $c_j \approx 0.20$.
*   **Scoring impact**: Because of high guessing probability, students who answer easy questions correctly receive low scores, whereas answering hard questions correctly yields very high scores.

#### 2. Isian Singkat (Short Answer)
*   **Grading**: Dichotomous (Correct = `1`, Wrong/Unanswered = `0`).
*   **Guessing Parameter ($c_j$)**: Since the student must type the answer (numeric or text) rather than picking a choice, the random guessing probability is virtually zero ($c_j = 0$).
*   **Scoring impact**: The model simplifies to the **2-Parameter Logistic (2PL)** model. This format provides much higher informational value about the student's actual ability, resulting in a very reliable and stable score weight.

#### 3. Pilihan Ganda Kompleks (Complex Matrix)
*   **Grading**: Polytomous (Partial Scoring) or Dichotomous (All-or-Nothing).
*   *Approach 1 (Dichotomous)*: The student must get **all** statements correct in the grid to receive `1` point. A single mismatch results in `0`.
*   *Approach 2 (Polytomous - Partial Credit)*: Handled via the **Partial Credit Model (PCM)**. If the question has $K$ sub-statements, the raw score is fractioned:
    $$\text{Raw Score} = \frac{\text{Number of Correct Statements}}{K}$$
    This raw fraction (e.g., $0.67$ for 2 out of 3 correct) is used to estimate the student's ability along a graded response curve.

---

### C. The 4-Step Scoring Process

1.  **Dichotomous/Polytomous Raw Grading**:
    Directly score each student's response (e.g., correct = 1, incorrect = 0, or partial score for complex matrices). No negative points are deducted for incorrect answers.
2.  **Item Parameter Calibration**:
    After all students complete the exam, the response matrix is analyzed to calculate the parameters $a_j$, $b_j$, and $c_j$ for each question.
3.  **Ability Estimation ($\theta$)**:
    Using Maximum Likelihood Estimation (MLE) or Expected A Posteriori (EAP), the system calculates each student's ability score $\theta_i$ based on the difficulty of the specific questions they answered correctly.
4.  **Scale Transformation**:
    The raw $\theta$ scores (which have a mean of 0 and standard deviation of 1) are transformed to a standard scale (typically mean = 500, standard deviation = 100) to produce the final UTBK score (usually ranging from 0 to 1000):
    $$\text{Score} = (\theta_i \times 100) + 500$$
