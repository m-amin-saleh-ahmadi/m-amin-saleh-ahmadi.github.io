import unittest
from engine.pinn_feedback import FeedbackController, gaussian_nll, regression_metrics, residual_sampling_probabilities

class PINNFeedbackTests(unittest.TestCase):
    def test_gaussian_nll_prefers_correct_mean(self):
        self.assertLess(gaussian_nll([1,2],[1,2],[0,0]),gaussian_nll([1,2],[3,4],[0,0]))
    def test_metrics_and_coverage(self):
        m=regression_metrics([1,2,3],[1,2,3],[0.1,0.1,0.1])
        self.assertEqual(m["rmse"],0); self.assertEqual(m["interval_coverage"],1)
    def test_residual_sampling_explores_and_focuses(self):
        p=residual_sampling_probabilities([0,1,9],uniform_fraction=0.3)
        self.assertAlmostEqual(sum(p),1); self.assertGreater(p[0],0); self.assertGreater(p[2],p[1])
    def test_loss_weights_are_bounded(self):
        w=FeedbackController().update({"data":0.01,"continuity":10,"momentum":5})
        self.assertTrue(all(0.25<=v<=4 for v in w.values()))
    def test_feedback_flags_physics_and_uncertainty(self):
        a=FeedbackController().validation_actions({"interval_coverage":0.7,"rmse":0.3},0.5,0.1)
        self.assertIn("recalibrate_uncertainty_or_review_noise_model",a)
        self.assertIn("increase_residual_sampling_and_review_pde_fit",a)

if __name__=="__main__": unittest.main()
