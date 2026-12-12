import base64
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
import json
import os
import json
from dotenv import load_dotenv
from google import genai
from google.genai import types
# GEMINI AI SETUP

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY not found in .env file")

client = genai.Client(api_key=GEMINI_API_KEY)

from database import get_db_connection, init_db


# -----------------------------------
# INITIALIZE APPLICATION
# -----------------------------------

app = FastAPI(title="Cool Folks API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db()


# -----------------------------------
# PRODUCT MODEL
# -----------------------------------

class Product(BaseModel):
    name: str
    category: str
    price: float
    image: Optional[str] = None
    description: Optional[str] = None
    sizes: list[str] = Field(default_factory=lambda: ["S", "M", "L", "XL"])
    colors: list[dict] = Field(default_factory=list)


# -----------------------------------
# ORDER MODELS
# -----------------------------------

class OrderItem(BaseModel):
    product_id: int
    quantity: int = Field(gt=0)
    selected_size: Optional[str] = None
    selected_color: Optional[str] = None


class CustomerOrder(BaseModel):
    customer_name: str
    phone: str
    email: Optional[str] = None
    address: str
    city: str
    state: str
    pincode: str
    items: list[OrderItem] = Field(min_length=1)


class OrderStatusUpdate(BaseModel):
    order_status: str


# -----------------------------------
# HELPER: FORMAT PRODUCT
# -----------------------------------

def format_product(product):

    result = dict(product)

    result["sizes"] = json.loads(result["sizes"] or "[]")
    result["colors"] = json.loads(result["colors"] or "[]")

    return result


# -----------------------------------
# HELPER: FORMAT ORDER
# -----------------------------------

def format_order(order):

    result = dict(order)

    result["items"] = [
        dict(item)
        for item in order["items"]
    ]

    return result


# -----------------------------------
# HOME ROUTE
# -----------------------------------

@app.get("/")
def home():

    return {
        "message": "Welcome to Cool Folks API!"
    }
    # ===================================
# AI CLOTHING IMAGE ANALYSIS
# ===================================

@app.post("/ai/analyze-clothing")
async def analyze_clothing(file: UploadFile = File(...)):

    # Check that the uploaded file is an image
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid image."
        )

    # Read the uploaded image
    image_data = await file.read()

    if len(image_data) > 2 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Image must be smaller than 2 MB."
        )

    try:
        # Convert image to Base64
        image_base64 = base64.b64encode(image_data).decode("utf-8")

        prompt = """
        Analyse this clothing image.

        Identify:
        1. Clothing name
        2. Category: top, bottom, onepiece, footwear, accessory, other
        3. Main colour
        4. Pattern: plain, striped, checked, printed, floral, etc.
        5. Style: casual, formal, streetwear, partywear, etc.

        Return only valid JSON in this exact format:
        {
            "name": "Clothing name",
            "category": "top",
            "color": "Black",
            "pattern": "Plain",
            "style": "Casual"
        }
        """

        response = client.interactions.create(
            model="gemini-3.5-flash-lite",
            input=[
                {
                    "type": "user_input",
                    "content": [
                        {
                            "type": "text",
                            "text": prompt
                        },
                        {
                            "type": "image",
                            "mime_type": file.content_type,
                            "data": image_base64
                        }
                    ]
                }
            ]
        )

        print("GEMINI RAW RESPONSE:", repr(response.output_text))

        cleaned_response = response.output_text.strip()
        cleaned_response = cleaned_response.replace("```json", "").replace("```", "").strip()

        result = json.loads(cleaned_response)

        return result

    except Exception as error:
        print("Clothing analysis error:", error)

        raise HTTPException(
            status_code=500,
            detail="Could not analyse the clothing image."
        )


# ===================================
# PRODUCT APIs
# ===================================

# GET ALL PRODUCTS

@app.get("/products")
def get_products():

    connection = get_db_connection()

    products = connection.execute(
        "SELECT * FROM products ORDER BY id"
    ).fetchall()

    connection.close()

    return [format_product(product) for product in products]


# GET ONE PRODUCT

@app.get("/products/{product_id}")
def get_product(product_id: int):

    connection = get_db_connection()

    product = connection.execute(
        "SELECT * FROM products WHERE id = ?",
        (product_id,)
    ).fetchone()

    connection.close()

    if product is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return format_product(product)


# ADD PRODUCT

@app.post("/products")
def add_product(product: Product):

    connection = get_db_connection()

    cursor = connection.execute(
        """
        INSERT INTO products
        (name, category, price, image, description, sizes, colors)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            product.name,
            product.category,
            product.price,
            product.image,
            product.description,
            json.dumps(product.sizes),
            json.dumps(product.colors)
        )
    )

    connection.commit()

    product_id = cursor.lastrowid

    connection.close()

    return {
        "message": "Product added successfully",
        "product_id": product_id
    }


# UPDATE PRODUCT

@app.put("/products/{product_id}")
def update_product(product_id: int, product: Product):

    connection = get_db_connection()

    existing = connection.execute(
        "SELECT id FROM products WHERE id = ?",
        (product_id,)
    ).fetchone()

    if existing is None:
        connection.close()

        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    connection.execute(
        """
        UPDATE products
        SET name = ?,
            category = ?,
            price = ?,
            image = ?,
            description = ?,
            sizes = ?,
            colors = ?
        WHERE id = ?
        """,
        (
            product.name,
            product.category,
            product.price,
            product.image,
            product.description,
            json.dumps(product.sizes),
            json.dumps(product.colors),
            product_id
        )
    )

    connection.commit()
    connection.close()

    return {
        "message": "Product updated successfully"
    }


# DELETE PRODUCT

@app.delete("/products/{product_id}")
def delete_product(product_id: int):

    connection = get_db_connection()

    existing = connection.execute(
        "SELECT id FROM products WHERE id = ?",
        (product_id,)
    ).fetchone()

    if existing is None:
        connection.close()

        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    # Preserve products that appear in previous orders
    ordered = connection.execute(
        "SELECT id FROM order_items WHERE product_id = ? LIMIT 1",
        (product_id,)
    ).fetchone()

    if ordered:
        connection.close()

        raise HTTPException(
            status_code=400,
            detail="This product is part of an existing order and cannot be deleted."
        )

    connection.execute(
        "DELETE FROM products WHERE id = ?",
        (product_id,)
    )

    connection.commit()
    connection.close()

    return {
        "message": "Product deleted successfully"
    }


# ===================================
# CUSTOMER ORDER APIs
# ===================================

# CREATE A CUSTOMER ORDER

@app.post("/orders")
def create_order(order: CustomerOrder):

    connection = get_db_connection()

    try:

        total_amount = 0
        order_items = []

        # Check every product and calculate the total
        for item in order.items:

            product = connection.execute(
                "SELECT * FROM products WHERE id = ?",
                (item.product_id,)
            ).fetchone()

            if product is None:
                raise HTTPException(
                    status_code=404,
                    detail=f"Product {item.product_id} not found"
                )

            available_sizes = json.loads(product["sizes"] or "[]")
            available_colors = json.loads(product["colors"] or "[]")

            if item.selected_size and available_sizes:
                if item.selected_size not in available_sizes:
                    raise HTTPException(
                        status_code=400,
                        detail=f"Invalid size for {product['name']}"
                    )

            if item.selected_color and available_colors:
                valid_colors = [
                    color["name"]
                    for color in available_colors
                ]

                if item.selected_color not in valid_colors:
                    raise HTTPException(
                        status_code=400,
                        detail=f"Invalid colour for {product['name']}"
                    )

            item_total = product["price"] * item.quantity

            total_amount += item_total

            order_items.append({
                "product_id": product["id"],
                "product_name": product["name"],
                "price": product["price"],
                "quantity": item.quantity,
                "selected_size": item.selected_size,
                "selected_color": item.selected_color
            })

        # Save customer order
        cursor = connection.execute(
            """
            INSERT INTO orders (
                customer_name,
                phone,
                email,
                address,
                city,
                state,
                pincode,
                total_amount,
                payment_method,
                payment_status,
                order_status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                order.customer_name,
                order.phone,
                order.email,
                order.address,
                order.city,
                order.state,
                order.pincode,
                total_amount,
                "Cash on Delivery",
                "Pending",
                "Pending"
            )
        )

        order_id = cursor.lastrowid

        # Save each purchased product
        for item in order_items:

            connection.execute(
                """
                INSERT INTO order_items (
                    order_id,
                    product_id,
                    product_name,
                    price,
                    quantity,
                    selected_size,
                    selected_color
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    order_id,
                    item["product_id"],
                    item["product_name"],
                    item["price"],
                    item["quantity"],
                    item["selected_size"],
                    item["selected_color"]
                )
            )

        connection.commit()

        return {
            "message": "Order placed successfully!",
            "order_id": order_id,
            "total_amount": total_amount,
            "payment_method": "Cash on Delivery",
            "order_status": "Pending"
        }

    except HTTPException:
        connection.rollback()
        raise

    except Exception as error:
        connection.rollback()

        raise HTTPException(
            status_code=500,
            detail="Could not create order"
        )

    finally:
        connection.close()


# GET ALL CUSTOMER ORDERS

@app.get("/orders")
def get_orders():

    connection = get_db_connection()

    orders = connection.execute(
        "SELECT * FROM orders ORDER BY id DESC"
    ).fetchall()

    result = []

    for order in orders:

        items = connection.execute(
            "SELECT * FROM order_items WHERE order_id = ?",
            (order["id"],)
        ).fetchall()

        result.append({
            **dict(order),
            "items": [dict(item) for item in items]
        })

    connection.close()

    return result


# GET ONE CUSTOMER ORDER

@app.get("/orders/{order_id}")
def get_order(order_id: int):

    connection = get_db_connection()

    order = connection.execute(
        "SELECT * FROM orders WHERE id = ?",
        (order_id,)
    ).fetchone()

    if order is None:
        connection.close()

        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    items = connection.execute(
        "SELECT * FROM order_items WHERE order_id = ?",
        (order_id,)
    ).fetchall()

    result = {
        **dict(order),
        "items": [dict(item) for item in items]
    }

    connection.close()

    return result


# UPDATE ORDER STATUS

@app.put("/orders/{order_id}/status")
def update_order_status(
    order_id: int,
    status: OrderStatusUpdate
):

    allowed_statuses = [
        "Pending",
        "Confirmed",
        "Shipped",
        "Delivered",
        "Cancelled"
    ]

    if status.order_status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid order status"
        )

    connection = get_db_connection()

    existing = connection.execute(
        "SELECT id FROM orders WHERE id = ?",
        (order_id,)
    ).fetchone()

    if existing is None:
        connection.close()

        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    connection.execute(
        """
        UPDATE orders
        SET order_status = ?
        WHERE id = ?
        """,
        (status.order_status, order_id)
    )

    connection.commit()
    connection.close()

    return {
        "message": "Order status updated successfully",
        "order_id": order_id,
        "order_status": status.order_status
    }
