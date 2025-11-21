
import express from "express";
import {
  getTasks,
  createTask,
  toggleCompleted,
  updateTask,
  deleteTask,
} from "../controllers/taskController.js";

const router = express.Router();

router.get("/", getTasks);
router.post("/", createTask);
router.patch("/:id/toggle", toggleCompleted); // toggle completed status
router.put("/:id", updateTask);               // update fields
router.delete("/:id", deleteTask);

export default router;
