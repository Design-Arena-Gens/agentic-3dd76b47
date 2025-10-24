```mermaid
erDiagram
  USER ||--o{ APPOINTMENT : books
  USER ||--o{ APPOINTMENT : attends
  USER ||--o{ PRESCRIPTION : issues
  APPOINTMENT ||--o{ PRESCRIPTION : generates

  USER {
    string _id
    string role
    string name
    string email
    string passwordHash
    string phone
    date dob
    string gender
    string address
    string medicalHistory
    string specialization
  }

  APPOINTMENT {
    string _id
    string patientId
    string doctorId
    string date
    string startTime
    string endTime
    string status
    string reason
    string notes
  }

  PRESCRIPTION {
    string _id
    string appointmentId
    string doctorId
    string patientId
    string medications
    string notes
    date issuedAt
  }
```
