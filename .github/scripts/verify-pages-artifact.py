"""Anonymous public metadata readiness; never grants token scopes or uploads again."""
import json,os,time,urllib.request
repo=os.environ['GITHUB_REPOSITORY'];run=os.environ['GITHUB_RUN_ID'];expected=os.environ['EXPECTED_ARTIFACT_ID']
if repo!='chenxingzi2371-sys/government-policy-public-site' or not run.isdigit() or not expected.isdigit():raise ValueError('invalid_packaging_provenance')
for attempt in range(6):
    with urllib.request.urlopen(f'https://api.github.com/repos/{repo}/actions/runs/{run}/artifacts?per_page=100',timeout=20) as r:
        rows=json.load(r)['artifacts']
    matching=[a for a in rows if a['name']=='github-pages' and not a['expired']]
    if len(matching)==1 and str(matching[0]['id'])==expected and matching[0]['size_in_bytes']>0:
        print('Pages artifact ID and source run verified');break
    if matching:raise ValueError('artifact_id_or_name_conflict')
    if attempt==5:raise ValueError('pages_artifact_not_visible_no_deployment')
    time.sleep(2)
