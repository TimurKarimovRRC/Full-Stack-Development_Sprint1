import { Router } from "express";
import {
    addFavoriteQuest,
    changeQuestReward,
    listFavoriteQuests,
    listQuests,
    removeQuest,
    removeFavoriteQuest,
    submitQuest,
} from "../controllers/questController.js";
import { requireAppUser } from "../middleware/requireAppUser.js";
import { validateBody, validateQuestId } from "../middleware/validateRequest.js";
import {
    newQuestSchema,
    updateQuestRewardSchema,
} from "../validations/questSchemas.js";

export const questRoutes = Router();

questRoutes.get("/", listQuests);
questRoutes.get("/favorites", requireAppUser, listFavoriteQuests);
questRoutes.put(
    "/:id/favorite",
    requireAppUser,
    validateQuestId,
    addFavoriteQuest,
);
questRoutes.delete(
    "/:id/favorite",
    requireAppUser,
    validateQuestId,
    removeFavoriteQuest,
);
questRoutes.post("/", validateBody(newQuestSchema), submitQuest);
questRoutes.patch(
    "/:id/reward",
    validateQuestId,
    validateBody(updateQuestRewardSchema),
    changeQuestReward,
);
questRoutes.delete("/:id", validateQuestId, removeQuest);
