import math
import unittest
from engine.learning_fabric import (
    regression_metrics, gaussian_nll, interval_coverage, conformal_radius,
    assert_disjoint_ids, fit_ridge, fit_logistic, PHYSICS_PLUGINS, ewma, zscore_outliers, rolling_mean_forecast
)

class StatisticalLearningTests(unittest.TestCase):
    def test_regression_metrics(self):
        m=regression_metrics([1,2,3],[1,3,2])
        self.assertAlmostEqual(m["mae"],2/3)
        self.assertAlmostEqual(m["rmse"],math.sqrt(2/3))
        self.assertAlmostEqual(m["bias"],0)

    def test_nll_coverage_and_conformal(self):
        self.assertTrue(math.isfinite(gaussian_nll([1,2],[1,2],[.5,.5])))
        self.assertEqual(interval_coverage([1,2],[0,1.5],[1.5,2.5])["coverage"],1)
        self.assertEqual(conformal_radius([1,2,3,4],.25),4)

    def test_leakage_guard(self):
        assert_disjoint_ids(["a","b"],["c"])
        with self.assertRaises(ValueError): assert_disjoint_ids(["a"],["a"])

    def test_ridge_baseline(self):
        model=fit_ridge([[0],[1],[2],[3]],[1,3,5,7],alpha=0,learning_rate=.03,steps=3000)
        pred=model["predict"]([[4],[5]])
        self.assertAlmostEqual(pred[0],9,delta=.15)
        self.assertAlmostEqual(pred[1],11,delta=.15)

    def test_logistic_baseline(self):
        model=fit_logistic([[-2],[-1],[1],[2]],[0,0,1,1],learning_rate=.1,steps=2500)
        p=model["predict_proba"]([[-2],[2]])
        self.assertLess(p[0],.2); self.assertGreater(p[1],.8)

    def test_time_series_and_anomaly_baselines(self):
        self.assertEqual(ewma([1, 2, 3], 0.5), [1, 1.5, 2.25])
        flags = zscore_outliers([1, 1, 1, 10], threshold=1.0)
        self.assertTrue(flags[-1]["outlier"])
        self.assertEqual(rolling_mean_forecast([1, 2, 3, 4], window=2, horizon=3), [3.5, 3.5, 3.5])

    def test_physics_plugin_registry(self):
        self.assertIn("shallow_water_2d",PHYSICS_PLUGINS)
        self.assertIn("fick_diffusion_1d",PHYSICS_PLUGINS)
        self.assertEqual(PHYSICS_PLUGINS["elasticity_1d"].status,"implemented")

if __name__=="__main__": unittest.main()
