#!/usr/bin/env python3
"""Rebuild manually verified OECD table snapshot (API returned 403).
Blank values are missing/not extracted, never zeros. B = break in series."""
import json
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'ansaintakyky-instituutioaineisto.js'
base='https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.ELS.SAE&df%5Bds%5D=DisseminateFinalDMZ&df%5Bid%5D=DSD_TUD_CBC%40'
trustbase='https://www.oecd.org/en/publications/oecd-survey-on-drivers-of-trust-in-public-institutions-2024-results-country-notes_a8004759-en/'
sources={
 'density':base+'DF_TUD&df%5Bvs%5D=1.0&dq=.&pd=%2C&to%5BTIME_PERIOD%5D=false&vw=tb',
 'density2000':base+'DF_TUD&df%5Bvs%5D=1.0&dq=NOR%2BGBR%2BSWE%2BISL%2BFIN%2BDNK..&pd=2000%2C&to%5BTIME_PERIOD%5D=false&vw=tb',
 'coverage':base+'DF_CBC&df%5Bvs%5D=1.0&dq=..&pd=2000%2C&to%5BTIME_PERIOD%5D=false&vw=tb',
 'coverageEarly':base+'DF_CBC&df%5Bvs%5D=1.0&dq=..&pd=%2C&to%5BTIME_PERIOD%5D=false&vw=tb',
 'coverageRecent':base+'DF_CBC&dq=..&pd=2020%2C2024&to%5BTIME_PERIOD%5D=false&vw=tb',
 'mediation':'https://www.oecd.org/en/publications/labour-mediation-in-the-nordic-countries_cf0a805c-en/full-report/setting-the-scene-what-is-mediation-and-how-does-it-plug-into-the-nordic-labour-relations-system_65cfe867.html',
 'ictwss':'https://www.oecd.org/en/data/datasets/oecdaias-ictwss-database.html',
 'FI':trustbase+'finland_596ba5da-en.html','SE':trustbase+'sweden_11ca1946-en.html','DK':trustbase+'denmark_ac5b6973-en.html','NO':trustbase+'norway_d9a67b9b-en.html',
 'future':'https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.GOV.GIP&df%5Bid%5D=DSD_GOV_INT%40DF_GOV_TDG_2025&dq=..TRUST_IFG.....&vw=tb',
 'history':'https://nordics.info/show/artikel/trade-unions-in-the-nordic-region',
 'sak':'https://www.sak.fi/tietoa-saksta/tama-on-sak/historia/',
 'ep':'https://www.europarl.europa.eu/workingpapers/soci/w9/market_en.htm',
 'fi':'https://www.eurofound.europa.eu/en/countries/finland/background',
 'fi2':'https://www.eurofound.europa.eu/en/countries/finland/collective-bargaining',
 'reform':'https://valtioneuvosto.fi/-/1410877/mahdollisuudet-paikalliseen-sopimiseen-laajenevat?languageId=fi_FI',
 'mediationReform':'https://valtioneuvosto.fi/-/1410877/vuodenvaihteen-2024-2025-muutoksia-tem-n-hallinnonalalla'}
def series(start,s):
 a=s.split();return {str(start+i):[None if v=='-' else float(v.rstrip('B')), 'B' if v.endswith('B') else None] for i,v in enumerate(a)}
density={
 'FI':series(1960,'29.7 29.6 33.3 35.2 35.6 36.3 37.2 38.6 38.5 44.2 47.8 52.8 57.0 58.7 62.0 64.0 65.7 65.2 65.7 67.1 68.4 67.4 67.8 68.3 68.9 69.7 70.5 69.7 70.7 71.1 70.6 73.8 76.2 77.6 77.3 78.4 77.3 76.5 76.6 75.4 73.6 78.7 76.6 75.2 74.8 74.0 73.0 71.7 70.6B 72.6 72.5 71.1 69.9 68.0 67.6 66.9 65.1 62.4 60.2 59.4 59.9 57.3 53.8 52.3 51.4'),
 'SE':series(1960,'63.5 63.8 64.8 64.6 65.4 65.2 64.6 65.6 65.9 66.8 66.4 67.9 69.0 70.4 72.1 72.9 73.7 75.8 76.8 77.1 77.8 78.1 78.2 79.0 80.4 80.9 82.9 82.5 81.6 80.8 80.1 80.1 83.0 83.9 83.7 83.1 82.7 82.1 81.2 80.6 79.0 77.5B 77.4 77.5 76.4 75.9 74.5 71.1 68.6 68.7 68.5 67.8 67.8 68.1 67.6 67.4 67.1 66.5 65.9 65.6 67.0 67.0 65.5 65.2 65.9'),
 'NO':series(1960,'54.0 54.7 53.8 53.9 53.5 53.2 52.6 52.5 52.3 52.3 52.1 52.4 51.6 52.9 53.8 53.2 52.0 53.3 53.7 55.1 56.7 57.2 56.9 56.5 56.9 56.5 56.0 54.6 55.1 56.8 57.3 56.9 57.0 56.9 56.8 56.4 55.6 54.6 54.8 53.9 52.4 51.7 52.0 51.5 51.3 51.0 51.1 50.0 49.9 50.2 50.5 49.8 50.1 49.9 50.2 49.9 50.0 50.0 49.7 50.2B 51.1 50.1 49.9 50.5 52.1'),
 'DK':series(2000,'72.5 71.4 70.8 68.1 70.2 69.4 67.2 65.3 64.2 64.3 64.5 64.9 64.5 64.2 64.1 63.9 63.2 62.6 63.4 62.9 64.0 63.1 61.6 60.9 60.4')}
coverage={
 'FI':series(1960,'63 - - - - 66 - - 73 - 73 - 73 - 77 - - - - - 70 - - - - 77 - - - - 85 - - - - 83 - - - - 85 - 91 - 91.4 - 87.7 - 87.6 - - - - - 91.9 - - 88.8 - - - - 88.8 - -'),
 'SE':series(2000,'87.7 - - - - 89.4 88.7 87.5 88.9 89.6 88.7 88.3 88.8 88.4 88.6 88.7 88.6 87.7 88.0 88.7 89.0 87.0 87.5B 87.9 88.0'),
 'DK':series(2000,'85.1 85.1 84.9 85.1 85.1 85.0 85.0 82.8 82.6 - - 83.0 83.7 - - 83.1 - - 82.0 - - 82.0 - 81.6 -'),
 'NO':series(2000,'- - - - 74 73 - - 74 - - - 71 73 72 - 70 69 - 71B - 72 72 72 -')}
for c in density:
 assert max(map(int,density[c]))==2024
 assert max(map(int,coverage[c]))==2024
 assert density[c]['2024'][0]=={'FI':51.4,'SE':65.9,'DK':60.4,'NO':52.1}[c]
assert coverage['FI']['2022'][0]==88.8
# 2023 survey scale 6–10, previous change as published (rounded).
# Trust gap = published difference by perceived political voice, not causal.
trust={'FI':[47,-14,21,38,43,82],'SE':[43,4,30,49,34,61],'DK':[44,-5,44,58,45,None],'NO':[48,-16,35,50,43,59]}
# Private-sector employer organisation density, OECD 2026 Table 1.1.
employer={'FI':[2022,64.0],'SE':[2024,83.0],'DK':[2023,53.3],'NO':[2023,74.8]}
d={'snapshot':'2026-12-24','sources':sources,'density':density,'coverage':coverage,'trust':trust,'trustColumns':['government','changeSince2021','voice','voiceTrustGap','futureGenerations','emergency'],'employer':employer,'notes':['OECD ICTWSS Data Explorer, manually transcribed published table snapshot. Denmark before 2000 not extracted; OECD has alternative newer series for Denmark (67.6 in 2024) not spliced.','Coverage denominator employees with right to bargain, density denominator employees; difference is not exact non-member coverage. Sweden 2024 coverage 88.0 in selected series snapshot; other revisions may differ.','Survey 2023 from OECD 2024 country notes, future generations from OECD Government at a Glance 2025, no sampling-error estimates.']}
out.write_text("'use strict';\nconst ATLAS_EARNINGS_INSTITUTIONS_DATA="+json.dumps(d,ensure_ascii=False,separators=(',',':'))+";\n")
print(out,len(out.read_bytes()))
