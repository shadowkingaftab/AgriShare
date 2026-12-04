"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestLogger = void 0;
const path_1 = __importDefault(require("path"));
const pino_1 = __importDefault(require("pino"));
const logger = (0, pino_1.default)({
    level: "info",
    transport: {
        target: "pino/file",
        options: { filename: path_1.default.join(process.cwd(), "logs", "request.log") },
    },
});
const requestLogger = (req, res, next) => {
    logger.info({ reqId: req.id, method: req.method, url: req.url }, "Request received");
    next();
};
exports.requestLogger = requestLogger;
