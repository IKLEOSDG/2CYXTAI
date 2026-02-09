const { v4: uuidv4 } = require("uuid");

class InMemoryJobQueue {
  constructor() {
    this.jobs = new Map();
  }

  createJob(type, payload) {
    const id = uuidv4();
    const job = {
      id,
      type,
      status: "queued",
      payload,
      resultUrl: null,
      error: null,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    this.jobs.set(id, job);
    return job;
  }

  getJob(id) {
    return this.jobs.get(id);
  }

  async runJob(id, processor) {
    const job = this.jobs.get(id);
    if (!job) return;
    job.status = "processing";
    job.updatedAt = Date.now();

    try {
      const result = await processor(job.payload);
      job.status = "done";
      job.resultUrl = result.resultUrl || null;
      job.resultMeta = result.resultMeta || null;
      job.updatedAt = Date.now();
    } catch (error) {
      job.status = "error";
      job.error = error.message;
      job.updatedAt = Date.now();
    }
  }

  cleanup(maxAgeMs) {
    const now = Date.now();
    for (const [id, job] of this.jobs.entries()) {
      if (now - job.createdAt > maxAgeMs) {
        this.jobs.delete(id);
      }
    }
  }
}

module.exports = { InMemoryJobQueue };
