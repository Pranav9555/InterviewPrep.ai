import express from "express";
import { googleAuth, logout } from "../controllers/auth.controller.js";
const authRoutes = express.Router();

authRoutes.post("/google",googleAuth);
authRoutes.get("/logout",logout);

export default authRoutes;

