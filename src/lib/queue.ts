import { Queue } from "bullmq";
import { connection } from "@/lib/redis";

export const reportQueue = new Queue("report-processing", { connection });
