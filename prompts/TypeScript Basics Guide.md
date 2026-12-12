**You:**

typescript bascis for backend development

* * *

**ChatGPT:**

# TypeScript Basics for Backend Development

Since you're learning backend development with **Node.js and Express.js**, let's learn TypeScript from a backend developer's perspective rather than covering every TypeScript feature.

Our goal is to understand how to build a real backend using:

- Node.js
- TypeScript
- Express.js
- MongoDB / PostgreSQL
- REST APIs
- Jest for testing

First, let's understand TypeScript and why backend developers use it.

# 1. What is TypeScript?

TypeScript is a programming language developed by Microsoft. It is a superset of JavaScript.

In simple words:

**JavaScript + Static Type Checking = TypeScript**

Consider this JavaScript code:

```javascript
function add(a, b) {
    return a + b;
}

console.log(add(10, 20));  // 30
console.log(add("10", 20)); // "1020"
```

JavaScript doesn't complain when we pass a string instead of a number.

Now look at TypeScript:

```typescript
function add(a: number, b: number): number {
    return a + b;
}

console.log(add(10, 20));

// Error: Argument of type string is not
// assignable to parameter of type number.
console.log(add("10", 20));
```

Here:

- `a: number` means a must be a number.
- `b: number` means b must be a number.
- `: number` after the parentheses means the function returns a number.

**Why is this useful in backend development?**

Imagine you're developing an e-commerce backend. Your order API expects:

```json
{
    "productId": 101,
    "quantity": 2,
    "price": 500
}
```

You don't want someone accidentally passing a string for `quantity` inside your backend logic.

TypeScript helps catch these mistakes during development.

# 2. Installing TypeScript

Let's create a backend project.

First, make sure Node.js is installed.

```bash
mkdir typescript-backend
cd typescript-backend

npm init -y
```

Install the dependencies:

```bash
npm install express
npm install -D typescript @types/node @types/express tsx
```

Initialize TypeScript:

```bash
npx tsc --init
```

Our initial project structure:

**typescript-backend**

src

index.ts

package.json

tsconfig.json

We use `.ts` instead of `.js` for TypeScript files.

# 3. Basic Types

This is the first concept you should learn.

JavaScript:

```javascript
let username = "Chandan";
let age = 21;
let isStudent = true;
```

TypeScript:

```typescript
let username: string = "Chandan";
let age: number = 21;
let isStudent: boolean = true;
```

Some common types:

| TypeScript type | Meaning |
| --- | --- |
| `string` | Text |
| `number` | Integers and decimals |
| `boolean` | true or false |
| `any` | Disables most type checking |
| `unknown` | Value whose type is not yet known |
| `string[]` | Array of strings |
| `number[]` | Array of numbers |
| `void` | No meaningful return value |
| `null` | No value |
| `undefined` | Value not assigned |

Example:

```typescript
let skills: string[] = [
    "Java",
    "Spring Boot",
    "TypeScript"
];

let marks: number[] = [80, 90, 95];

function greet(name: string): void {
    console.log("Hello " + name);
}
```

**Important:** TypeScript can automatically infer types.

```typescript
let age = 21;
```

TypeScript already understands that `age` is a number. You don't need to write `: number` every time.

# 4. Objects and Interfaces

This is particularly important for backend development.

Imagine you're building a user registration API.

A user has:

- id
- name
- email
- age

In JavaScript:

```javascript
const user = {
    id: 1,
    name: "Chandan",
    email: "chandan@gmail.com",
    age: 21
};
```

In TypeScript, we can define the structure using an interface.

```typescript
interface User {
    id: number;
    name: string;
    email: string;
    age: number;
}

const user: User = {
    id: 1,
    name: "Chandan",
    email: "chandan@gmail.com",
    age: 21
};
```

An interface defines the structure an object should follow.

For example:

```typescript
const user: User = {
    id: 1,
    name: "Chandan",
    email: "chandan@gmail.com"
};
```

This produces an error because `age` is missing.

### Optional properties

Sometimes a property is not mandatory.

```typescript
interface User {
    id: number;
    name: string;
    email: string;
    age?: number;
}
```

The `?` means age is optional.

Both are now valid:

```typescript
const user1: User = {
    id: 1,
    name: "Chandan",
    email: "test@gmail.com"
};

const user2: User = {
    id: 2,
    name: "Rahul",
    email: "rahul@gmail.com",
    age: 22
};
```

**Where will you use interfaces?**

- User objects
- Request body structures
- API response structures
- Database entities
- Service parameters
- Configuration objects

# 5. Functions in TypeScript

You already know JavaScript functions. TypeScript adds parameter and return types.

```typescript
function calculateTotal(
    price: number,
    quantity: number
): number {

    return price * quantity;
}
```

Arrow functions:

```typescript
const calculateTotal = (
    price: number,
    quantity: number
): number => {

    return price * quantity;
};
```

Functions returning nothing:

```typescript
function printMessage(message: string): void {
    console.log(message);
}
```

Functions accepting objects:

```typescript
interface Product {
    id: number;
    name: string;
    price: number;
}

function displayProduct(product: Product): void {
    console.log(product.name);
    console.log(product.price);
}
```

# 6. Union Types

Sometimes a variable can contain more than one type of value.

For example, an API might return a user ID as either a number or a string.

```typescript
let userId: number | string;

userId = 101;
userId = "USER101";
```

The `|` symbol means OR.

Another backend example:

```typescript
type OrderStatus =
    "PENDING" |
    "PROCESSING" |
    "SHIPPED" |
    "DELIVERED";

let status: OrderStatus = "PENDING";
```

Now you cannot accidentally assign:

```typescript
status = "COMPLETED"; // Error
```

This is particularly useful for:

- Order statuses
- Payment statuses
- User roles
- API response types

# 7. Classes in TypeScript

Since you already work with Java and Spring Boot, this concept will be familiar.

TypeScript supports classes, constructors, access modifiers and inheritance.

```typescript
class User {
    private id: number;
    public name: string;

    constructor(id: number, name: string) {
        this.id = id;
        this.name = name;
    }

    getUserDetails(): string {
        return `${this.id} - ${this.name}`;
    }
}

const user = new User(1, "Chandan");

console.log(user.getUserDetails());
```

### Access modifiers

| Modifier | Meaning |
| --- | --- |
| `public` | Accessible everywhere |
| `private` | Accessible only inside the class |
| `protected` | Accessible inside the class and subclasses |
| `readonly` | Cannot be reassigned after initialization |

You can also write:

```typescript
class User {
    constructor(
        private id: number,
        public name: string
    ) {}
}
```

This is called a parameter property. TypeScript automatically declares and initializes those class properties.

# 8. Async/Await and Promises

This is extremely important for backend development.

Your backend frequently performs asynchronous operations:

- Fetching users from a database.
- Sending emails.
- Calling external APIs.
- Uploading files.

Example:

```typescript
interface User {
    id: number;
    name: string;
}

async function getUser(): Promise<User> {

    return {
        id: 1,
        name: "Chandan"
    };
}
```

Understand this:

`Promise<User>` means the function asynchronously returns a value of type `User`.

Another example:

```typescript
async function getUserName(): Promise<string> {

    return "Chandan";
}
```

Here the function returns a Promise that resolves to a string.

You will use these extensively in Express controllers and services.

# 9. Express.js with TypeScript

Now let's connect what we learned to actual backend development.

Create `src/index.ts`.

```typescript

import express, { Request, Response } from "express";

const app = express();

app.use(express.json());

interface User {
    id: number;
    name: string;
    email: string;
}

const users: User[] = [];

app.get("/users", (req: Request, res: Response) => {
    res.json(users);
});

app.post("/users", (req: Request, res: Response) => {

    const user: User = {
        id: users.length + 1,
        name: req.body.name,
        email: req.body.email
    };

    users.push(user);

    res.status(201).json(user);
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});

```

Let's understand the important parts.

**1. Request and Response**

```typescript
app.get("/users", (req: Request, res: Response) => {
    res.json(users);
});
```

- `Request` represents the incoming HTTP request.
- `Response` represents the outgoing HTTP response.

**2. Interface**

```typescript
interface User {
    id: number;
    name: string;
    email: string;
}
```

Defines the structure of our user.

**3. Typed array**

```typescript
const users: User[] = [];
```

This array can contain only objects matching the `User` interface.

**4. Request body**

```typescript
req.body.name
```

Express receives request data here. By default, its type is not strongly validated against our `User` interface.

Important: TypeScript types disappear at runtime. You still need validation using something like Zod to ensure incoming API data is actually valid.

# 10. TypeScript vs JavaScript vs Java

Since you know Java and JavaScript, this comparison might help.

| Feature | JavaScript | TypeScript | Java |
| --- | --- | --- | --- |
| Static typing | No | Yes | Yes |
| Interfaces | No (as TS interfaces) | Yes | Yes |
| Classes | Yes | Yes | Yes |
| Compilation | No TS compilation | Compiles to JS | Compiles to bytecode |
| Runtime | Node.js/browser | Node.js/browser after compilation | JVM |
| Backend frameworks | Express | Express | Spring Boot |

One important distinction: TypeScript compiles into JavaScript. Node.js ultimately executes JavaScript, not TypeScript directly.

---

# 11. What should you learn next?

I recommend learning these concepts in this order.

**TypeScript backend learning roadmap**

1. **TypeScript fundamentals**
  Variables, types, arrays, objects, functions, interfaces, union types.
  (Start here)
2. **Intermediate TypeScript**
  Type aliases, generics, enums, optional properties, type narrowing, utility types.
3. **Node.js with TypeScript**
  Modules, imports/exports, environment variables, npm scripts, tsconfig.
4. **Express.js with TypeScript**
  Routes, controllers, middleware, request/response types, error handling.
5. **Database integration**
  MongoDB or PostgreSQL, Prisma/ORM, repositories, models.
6. **Backend testing**
  Jest, Supertest, unit testing, integration testing, TDD.
7. **Build a complete project**
  Authentication, JWT, CRUD APIs, validation, database, testing and deployment.

# 12. Practice Exercise

Before moving forward, try this small exercise.

Create a `Product` interface and a function that calculates the total price of a product.

Requirements:

1. Product should have `id`, `name`, `price` and `quantity`.
2. All properties should have appropriate types.
3. Create a function called `calculateTotal`.
4. It should accept a Product object.
5. It should return `price * quantity`.

**Write your TypeScript solution**

Submit for review

Show expected solution

**My recommendation:** Don't try to learn all TypeScript concepts before building a backend. Learn the fundamentals first, then implement them in Express.

We can build a complete **Node.js + Express + TypeScript backend** step by step, learning each TypeScript concept exactly when we need it.