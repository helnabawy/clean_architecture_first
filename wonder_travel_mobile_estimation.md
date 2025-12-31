# 📱 (Wonder Travel) Flutter B2C Flights App – Feature Breakdown & Estimations

## 🔑 Core Features to Implement (from MVP BRD + Guidelines & WINGIE App)

### 1. User Flow
- **Make the Structure of the App**
  - Apply Clean Architecture Structure
  - Create the Splash screen
  - Home Screen

**Estimation**:  
- Development: 1 week  

---

### 2. Flight Search
- Search flights using filters (origin, destination, dates, passengers).
- Integration with **NDC-WT APIs**.
- Display results with pricing, airline, duration, etc.

**Estimation**:  
- Development & Testing: 1 week

---


### 3. Book & Pay
- Config Testing & Production Environment
- Select flight, enter passenger details.
- Payment integration (at least **2 gateways**: e.g., Through API and redirection url). _(NOT Determined)_
- Option to Download E-ticket (PDF export). _(NOT Determined)_
- (Hold Pay) Payment completed later through customer service.
- Api Integration with hold pay

**Estimation**:  
- Development & Testing: 1.5 week

---

### 4. Booking Inquiry 
- Apply Filter to Search for extra parameters (referenceId, name, dates)
- Display Booking Details
- Option to Download Booking Details (PDF export). _(NOT Determined)_

**Estimation**:  
- Development & Testing: 0.5 week

---


**Estimation**:  
- Development & Testing: 1 week  

---

### 7. Multilingual Support
- Arabic + English.
- RTL support for Arabic.

**Estimation**:  
- Development & Testing: 0.5 week  

---

### Deployment
- CI/CD pipelines for Flutter (per guidelines).
- Logging & Monitoring hooks (mobile crash reports).

**Estimation**:  
- Development & Testing: 0.5 week  


### Unit Testing 
- Unit tests Core business cases.
- Widget Testing (required ui testing).

**Estimation**:  
- Testing: 0.5 week  

---

## 🕒 Rough Estimation with buffer

| Feature | Dev (weeks) | Testing (weeks) |
|---------|-------------|-----------------|
| Structure | 1 | 0 |
| Flight Search | 0.5 | 0.5 |
| Book & Pay | 1 | 0.5 |
| Booking Inquiry | 0.5 | 0 |
| Multilingual | 0.25 | 0.25 |
| Deployment | 0.5 | 0 |
| Unit Testing | TBD | TBD