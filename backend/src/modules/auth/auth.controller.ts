
import { Request, Response, NextFunction } from "express";
import * as authService from "./auth.service";

// Handles incoming registration requests.
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { name, email, password } = req.body;

    // Delegate the registration logic to the service layer.
    const user = await authService.registerUser(
      name,
      email,
      password
    );

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user
    });
  } catch (error) {
    // Pass errors to Express error handling middleware.
    return next(error);
  }
};



export const login = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        // Extract login credentials from the request body.
        const { email, password } = req.body;

        // Call the service to authenticate the user.
        const result = await authService.loginUser(email, password);

        // Return the JWT token and user details.
        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: result
        });
    } catch (error) {
        return next(error);
    }
};
