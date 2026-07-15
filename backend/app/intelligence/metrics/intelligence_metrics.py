import logging

logger = logging.getLogger("redscout.intelligence")

class IntelligenceMetrics:
    def __init__(self):
        self.total_matches = 0
        self.sum_similarity = 0.0
        self.sum_ranking_score = 0.0
        self.sum_hidden_talent_bonus = 0.0
        self.sum_pipeline_time = 0.0

    def record_pipeline(self, similarity: float, ranking_score: float, hidden_talent_bonus: float, pipeline_time: float):
        self.total_matches += 1
        self.sum_similarity += similarity
        self.sum_ranking_score += ranking_score
        self.sum_hidden_talent_bonus += hidden_talent_bonus
        self.sum_pipeline_time += pipeline_time
        logger.info(f"Pipeline Executed. Time: {pipeline_time:.2f}s | Score: {ranking_score:.2f} | Bonus: {hidden_talent_bonus:.2f}")

    def get_average_similarity(self) -> float:
        return self.sum_similarity / self.total_matches if self.total_matches > 0 else 0.0

    def get_average_ranking_score(self) -> float:
        return self.sum_ranking_score / self.total_matches if self.total_matches > 0 else 0.0

    def get_average_hidden_talent_bonus(self) -> float:
        return self.sum_hidden_talent_bonus / self.total_matches if self.total_matches > 0 else 0.0

    def get_average_pipeline_time(self) -> float:
        return self.sum_pipeline_time / self.total_matches if self.total_matches > 0 else 0.0

intelligence_metrics = IntelligenceMetrics()
