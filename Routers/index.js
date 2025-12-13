const router = require("express").Router();
const shortenedUrlRouter = require("./shortenedUrlRouters");

router.use("/", shortenedUrlRouter);

module.exports = router;