import { Router } from "express";
import { requireAppUser } from "../api/v1/middleware/requireAppUser.js";
import {
    getGuild,
    recruitAdventurer,
    dismissAdventurer,
    updateGuildMember,
} from "../controllers/guildLedgerController.js";

const router = Router();

router.use(requireAppUser);

router.get("/", getGuild);
router.post("/:id", recruitAdventurer);
router.delete("/:id", dismissAdventurer);
router.patch("/:id", updateGuildMember);

export default router;