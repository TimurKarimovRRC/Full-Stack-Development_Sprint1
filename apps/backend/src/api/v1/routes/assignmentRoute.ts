import { Router, type RequestHandler } from "express";
import { assignmentController } from "../controllers/assignmentController.js";
import { assignmentSchema, assignmentIdSchema  } from "../validations/assignmentSchema.js";
import { validateBody } from "../middleware/validateRequest.js";
import { requireAppUser } from "../middleware/requireAppUser.js";

const router = Router();

const validateAssignmentId: RequestHandler = (req, res, next) => {
    const result = assignmentIdSchema.safeParse(req.params.id);

    if(!result.success) {
        res.status(400).json({ error: "Invalid assignment id." });
        return;
    }
    
    next();
}
// public
router.get("/", assignmentController.getAssignments);

// signed-in - user's own assignments
router.get("/my", requireAppUser, assignmentController.getMyAssignments);

// signed-in - create, complete and delete own assignments
router.post("/", requireAppUser, validateBody(assignmentSchema), assignmentController.createAssignment);
router.patch("/:id/complete", requireAppUser, validateAssignmentId, assignmentController.completedAssignment);
router.delete("/:id", requireAppUser, validateAssignmentId, assignmentController.deleteAssignment);

export default router;