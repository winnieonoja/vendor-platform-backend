import express from "express";
import { getPublishedCmsPages, getCmsPageBySlug } from "../controllers/cmsPage.controller.js";

const router = express.Router();

// PUBLIC: Retrieve all published CMS pages
router.get("/published", getPublishedCmsPages);

// PUBLIC: Retrieve a published CMS page using its slug
router.get("/slug/:slug", getCmsPageBySlug);

// ADMIN-ONLY ROUTES
// These will be added when Developer 1
// completes authentication and authorization.

export default router;