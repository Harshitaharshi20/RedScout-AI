import time

class AIMetrics:
    def __init__(self):
        self.total_calls = 0
        self.successful_calls = 0
        self.failed_calls = 0
        self.total_retries = 0
        self.total_latency = 0.0

    def record_success(self, latency: float):
        self.total_calls += 1
        self.successful_calls += 1
        self.total_latency += latency

    def record_failure(self):
        self.total_calls += 1
        self.failed_calls += 1

    def record_retry(self):
        self.total_retries += 1

    def get_average_latency(self) -> float:
        if self.successful_calls == 0:
            return 0.0
        return self.total_latency / self.successful_calls

ai_metrics = AIMetrics()
