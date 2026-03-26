const express = require("express");

const { authRequired } = require("../middlewares/auth.middleware");
const { validate } = require("../middlewares/validate.middleware");
const { TasksController } = require("../controllers/tasks.controller");
const {
  uuidParamSchema,
  createTaskSchema,
  updateTaskSchema,
  listTasksSchema,
} = require("../validators/tasks.validators");

const router = express.Router();

router.post("/", authRequired, validate({ body: createTaskSchema }), TasksController.create);
router.get("/", authRequired, validate({ query: listTasksSchema }), TasksController.list);
router.get("/:id", authRequired, validate({ params: uuidParamSchema }), TasksController.getById);
router.put("/:id", authRequired, validate({ params: uuidParamSchema, body: updateTaskSchema }), TasksController.update);
router.delete("/:id", authRequired, validate({ params: uuidParamSchema }), TasksController.remove);

module.exports = router;

