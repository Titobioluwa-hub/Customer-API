# Customers API

A simple REST API for retrieving customer information stored in a MySQL database, built with **FastAPI** and **SQLAlchemy**.

## Features

- Retrieve all customers
- Retrieve a single customer by ID
- Returns a `404 Not Found` error when a customer does not exist
- Controls response fields with a Pydantic schema (`CustomerOut`)
- Interactive API documentation at `/docs`

## Tech Stack

- Python 3
- FastAPI
- SQLAlchemy
- Pydantic
- MySQL (with the PyMySQL driver)
- Uvicorn

## Project Structure

```
.
├── main.py            # FastAPI app and endpoints
├── models.py          # SQLAlchemy Customer model
├── schemas.py         # Pydantic CustomerOut schema
├── database.py        # Database connection and session setup
├── requirements.txt   # Project dependencies
└── README.md
```

## Setup Instructions

### 1. Install dependencies

```bash
pip install -r requirements.txt
```

### 2. Create the MySQL database

Open MySQL Workbench, phpMyAdmin, or the MySQL terminal and run:

```sql
CREATE DATABASE customers_db;
```

### 3. Configure the database connection

In `database.py`, update the connection string with your own MySQL details:

```python
DATABASE_URL = "mysql+pymysql://USERNAME:PASSWORD@localhost:3306/customers_db"
```

### 4. Run the server

```bash
uvicorn main:app --reload
```

When the server starts, the `customers` table is created automatically from the `Customer` model.

### 5. Add sample data

```sql
USE customers_db;

INSERT INTO customers (name, email, phone, city) VALUES
('Adaeze Okafor', 'adaeze@example.com', '08012345678', 'Lagos'),
('Tunde Bakare', 'tunde@example.com', NULL, 'Ibadan'),
('Ngozi Eze', 'ngozi@example.com', '08098765432', NULL);
```

## API Endpoints

| Method | Endpoint                    | Description                  |
|--------|-----------------------------|------------------------------|
| GET    | `/customers`                | Get all customers            |
| GET    | `/customers/{customer_id}`  | Get a customer by ID         |

### Customer Model

| Field   | Type    | Required |
|---------|---------|----------|
| `id`    | Integer | Yes (primary key) |
| `name`  | String  | Yes      |
| `email` | String  | Yes      |
| `phone` | String  | No       |
| `city`  | String  | No       |

### Example Responses

**`GET /customers/1`** returns `200 OK`:

```json
{
  "id": 1,
  "name": "Adaeze Okafor",
  "email": "adaeze@example.com",
  "phone": "08012345678",
  "city": "Lagos"
}
```

**`GET /customers/999`** returns `404 Not Found`:

```json
{
  "detail": "Customer not found"
}
```

## Testing

1. Start the server with `uvicorn main:app --reload`.
2. Open **http://127.0.0.1:8000/docs** in your browser.
3. Expand an endpoint, click **Try it out**, then click **Execute**.
4. Confirm that:
   - `GET /customers` returns all customers.
   - `GET /customers/{customer_id}` returns the correct customer.
   - A non-existent ID returns a `404` response.

## Troubleshooting

| Problem | Likely fix |
|---------|-----------|
| `Can't connect to MySQL server` | Make sure MySQL is running |
| `Access denied for user` | Check the username and password in `DATABASE_URL` |
| `Unknown database` | Create the database with `CREATE DATABASE customers_db;` |
| `No module named ...` | Run `pip install -r requirements.txt` |
| `GET /customers` returns `[]` | The table is empty, so insert sample data |
