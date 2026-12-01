"""Offline Pages artifact provenance and upload failure checks."""
import io,json,os,runpy,unittest
from pathlib import Path
from unittest.mock import patch
SCRIPT=Path(__file__).resolve().parents[1]/'.github/scripts/verify-pages-artifact.py'
class Readiness(unittest.TestCase):
    def run_guard(self,rows,expected='123'):
        env={'GITHUB_REPOSITORY':'chenxingzi2371-sys/government-policy-public-site','GITHUB_RUN_ID':'456','EXPECTED_ARTIFACT_ID':expected}
        with patch.dict(os.environ,env),patch('urllib.request.urlopen',return_value=io.BytesIO(json.dumps({'artifacts':rows}).encode())):
            runpy.run_path(str(SCRIPT),run_name='__main__')
    def test_exact_uploaded_asset(self):
        self.run_guard([{'id':123,'name':'github-pages','expired':False,'size_in_bytes':256}])
    def test_different_artifact_stops(self):
        with self.assertRaises(ValueError):self.run_guard([{'id':999,'name':'github-pages','expired':False,'size_in_bytes':256}])
    def test_missing_output_stops(self):
        with self.assertRaises(ValueError):self.run_guard([],expected='')
    def test_api_failure_stops_without_deploy(self):
        env={'GITHUB_REPOSITORY':'chenxingzi2371-sys/government-policy-public-site','GITHUB_RUN_ID':'456','EXPECTED_ARTIFACT_ID':'123'}
        with patch.dict(os.environ,env),patch('urllib.request.urlopen',side_effect=PermissionError('403')):
            with self.assertRaises(PermissionError):runpy.run_path(str(SCRIPT),run_name='__main__')
if __name__=='__main__':unittest.main()
