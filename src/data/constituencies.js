// The 650 Westminster constituencies on the July 2024 boundaries.
// Names from ONS boundary data (Open Government Licence). The leanings are game
// approximations from each seat's history and geography, not real election results.
// Each row is name|region|leaning|type.
const REGIONS = ['London', 'South', 'Midlands', 'North', 'Wales', 'Scotland', 'Northern Ireland']
const LEANS = { c: 'con', l: 'lab', m: 'swing', d: 'ld', s: 'snp', p: 'plaid', g: 'green', n: 'ni' }
const KINDS = { c: 'city', t: 'town', r: 'rural' }

const ROWS = `
Aberafan Maesteg|4|l|t
Aberdeen North|5|s|t
Aberdeen South|5|s|t
Aberdeenshire North and Moray East|5|s|r
Airdrie and Shotts|5|s|t
Aldershot|1|m|t
Aldridge-Brownhills|2|m|t
Alloa and Grangemouth|5|s|t
Altrincham and Sale West|3|m|t
Alyn and Deeside|4|l|t
Amber Valley|2|l|t
Angus and Perthshire Glens|5|s|r
Arbroath and Broughty Ferry|5|s|r
Argyll, Bute and South Lochaber|5|s|r
Arundel and South Downs|1|c|r
Ashfield|2|l|t
Ashford|1|c|t
Ashton-under-Lyne|3|l|c
Aylesbury|1|c|t
Ayr, Carrick and Cumnock|5|s|r
Banbury|1|c|r
Bangor Aberconwy|4|c|r
Barking|0|m|c
Barnsley North|3|m|t
Barnsley South|3|m|t
Barrow and Furness|3|c|r
Basildon and Billericay|1|m|t
Basingstoke|1|c|t
Bassetlaw|3|l|r
Bath|1|d|t
Bathgate and Linlithgow|5|s|t
Battersea|0|c|c
Beaconsfield|1|m|t
Beckenham and Penge|0|m|c
Bedford|2|l|c
Belfast East|6|n|t
Belfast North|6|n|t
Belfast South and Mid Down|6|n|t
Belfast West|6|n|c
Bermondsey and Old Southwark|0|c|c
Berwickshire, Roxburgh and Selkirk|5|s|r
Bethnal Green and Stepney|0|m|c
Beverley and Holderness|3|c|r
Bexhill and Battle|1|c|r
Bexleyheath and Crayford|0|m|c
Bicester and Woodstock|1|c|r
Birkenhead|3|m|c
Birmingham Edgbaston|2|l|c
Birmingham Erdington|2|l|c
Birmingham Hall Green and Moseley|2|l|c
Birmingham Hodge Hill and Solihull North|2|l|c
Birmingham Ladywood|2|l|c
Birmingham Northfield|2|l|c
Birmingham Perry Barr|2|l|c
Birmingham Selly Oak|2|l|c
Birmingham Yardley|2|l|c
Bishop Auckland|3|l|r
Blackburn|3|l|c
Blackley and Middleton South|3|l|c
Blackpool North and Fleetwood|3|l|c
Blackpool South|3|l|c
Blaenau Gwent and Rhymney|4|l|t
Blaydon and Consett|3|m|t
Blyth and Ashington|3|m|t
Bognor Regis and Littlehampton|1|m|t
Bolsover|2|l|t
Bolton North East|3|l|c
Bolton South and Walkden|3|l|c
Bolton West|3|m|t
Bootle|3|l|c
Boston and Skegness|2|c|r
Bournemouth East|1|l|c
Bournemouth West|1|l|c
Bracknell|1|c|t
Bradford East|3|l|c
Bradford South|3|l|t
Bradford West|3|l|c
Braintree|1|m|r
Brecon, Radnor and Cwm Tawe|4|c|r
Brent East|0|l|c
Brent West|0|l|c
Brentford and Isleworth|0|c|c
Brentwood and Ongar|1|c|r
Bridgend|4|l|t
Bridgwater|1|c|r
Bridlington and The Wolds|3|c|r
Brigg and Immingham|3|c|r
Brighton Kemptown and Peacehaven|1|l|c
Brighton Pavilion|1|g|c
Bristol Central|1|g|c
Bristol East|1|c|c
Bristol North East|1|c|c
Bristol North West|1|c|c
Bristol South|1|c|c
Broadland and Fakenham|2|c|r
Bromley and Biggin Hill|0|m|t
Bromsgrove|2|c|t
Broxbourne|1|m|t
Broxtowe|2|l|t
Buckingham and Bletchley|1|c|r
Burnley|3|l|t
Burton and Uttoxeter|2|m|t
Bury North|3|m|t
Bury South|3|l|c
Bury St Edmunds and Stowmarket|2|c|r
Caerfyrddin|4|p|r
Caerphilly|4|l|t
Caithness, Sutherland and Easter Ross|5|d|r
Calder Valley|3|c|r
Camborne and Redruth|1|c|r
Cambridge|2|c|c
Cannock Chase|2|l|t
Canterbury|1|c|t
Cardiff East|4|l|c
Cardiff North|4|l|t
Cardiff South and Penarth|4|l|t
Cardiff West|4|l|t
Carlisle|3|l|r
Carshalton and Wallington|0|d|c
Castle Point|1|m|t
Central Ayrshire|5|s|t
Central Devon|1|c|r
Central Suffolk and North Ipswich|2|c|r
Ceredigion Preseli|4|p|r
Chatham and Aylesford|1|m|t
Cheadle|3|d|c
Chelmsford|1|d|c
Chelsea and Fulham|0|c|c
Cheltenham|1|d|c
Chesham and Amersham|1|m|t
Chester North and Neston|2|m|t
Chester South and Eddisbury|2|c|r
Chesterfield|2|l|t
Chichester|1|c|r
Chingford and Woodford Green|0|l|c
Chippenham|1|c|r
Chipping Barnet|0|c|c
Chorley|3|m|t
Christchurch|1|c|t
Cities of London and Westminster|0|c|c
City of Durham|3|m|t
Clacton|1|m|t
Clapham and Brixton Hill|0|l|c
Clwyd East|4|c|r
Clwyd North|4|l|t
Coatbridge and Bellshill|5|s|t
Colchester|1|c|c
Colne Valley|3|l|t
Congleton|2|l|t
Corby and East Northamptonshire|2|c|r
Coventry East|2|l|c
Coventry North West|2|l|c
Coventry South|2|l|c
Cowdenbeath and Kirkcaldy|5|s|t
Cramlington and Killingworth|3|m|t
Crawley|1|m|t
Crewe and Nantwich|2|m|t
Croydon East|0|l|c
Croydon South|0|c|c
Croydon West|0|l|c
Cumbernauld and Kirkintilloch|5|s|t
Dagenham and Rainham|0|m|c
Darlington|3|l|t
Dartford|0|c|t
Daventry|2|c|r
Derby North|2|l|c
Derby South|2|l|c
Derbyshire Dales|2|c|r
Dewsbury and Batley|3|l|t
Didcot and Wantage|1|c|r
Doncaster Central|3|l|t
Doncaster East and the Isle of Axholme|3|c|r
Doncaster North|3|l|t
Dorking and Horley|1|c|r
Dover and Deal|1|c|t
Droitwich and Evesham|2|c|r
Dudley|2|c|c
Dulwich and West Norwood|0|c|c
Dumfries and Galloway|5|s|r
Dumfriesshire, Clydesdale and Tweeddale|5|s|r
Dundee Central|5|s|c
Dunfermline and Dollar|5|s|r
Dunstable and Leighton Buzzard|1|m|t
Dwyfor Meirionnydd|4|p|r
Ealing Central and Acton|0|c|c
Ealing North|0|c|c
Ealing Southall|0|l|c
Earley and Woodley|1|m|t
Easington|3|l|t
East Antrim|6|n|r
East Grinstead and Uckfield|1|c|r
East Ham|0|l|c
East Hampshire|1|c|r
East Kilbride and Strathaven|5|s|r
East Londonderry|6|n|r
East Renfrewshire|5|s|t
East Surrey|1|c|r
East Thanet|1|l|c
East Wiltshire|1|c|r
East Worthing and Shoreham|1|m|t
Eastbourne|1|d|c
Eastleigh|1|d|t
Edinburgh East and Musselburgh|5|s|c
Edinburgh North and Leith|5|s|c
Edinburgh South|5|s|c
Edinburgh South West|5|s|t
Edinburgh West|5|d|t
Edmonton and Winchmore Hill|0|l|c
Ellesmere Port and Bromborough|2|m|c
Eltham and Chislehurst|0|c|c
Ely and East Cambridgeshire|2|c|r
Enfield North|0|c|c
Epping Forest|1|c|t
Epsom and Ewell|0|c|t
Erewash|2|l|t
Erith and Thamesmead|0|m|c
Esher and Walton|0|d|t
Exeter|1|c|c
Exmouth and Exeter East|1|m|t
Falkirk|5|s|t
Fareham and Waterlooville|1|m|t
Farnham and Bordon|1|m|t
Faversham and Mid Kent|1|c|r
Feltham and Heston|0|m|c
Fermanagh and South Tyrone|6|n|r
Filton and Bradley Stoke|1|m|t
Finchley and Golders Green|0|c|c
Folkestone and Hythe|1|c|t
Forest of Dean|1|c|r
Foyle|6|n|t
Frome and East Somerset|1|d|r
Fylde|3|m|t
Gainsborough|3|m|r
Gateshead Central and Whickham|3|l|c
Gedling|2|l|t
Gillingham and Rainham|1|m|c
Glasgow East|5|s|c
Glasgow North|5|s|c
Glasgow North East|5|s|c
Glasgow South|5|s|c
Glasgow South West|5|s|c
Glasgow West|5|s|c
Glastonbury and Somerton|1|c|r
Glenrothes and Mid Fife|5|s|t
Gloucester|1|c|c
Godalming and Ash|1|c|r
Goole and Pocklington|3|c|r
Gordon and Buchan|5|s|r
Gorton and Denton|3|l|c
Gosport|1|l|c
Gower|4|c|r
Grantham and Bourne|2|c|r
Gravesham|1|c|t
Great Grimsby and Cleethorpes|3|l|c
Great Yarmouth|2|c|t
Greenwich and Woolwich|0|l|c
Guildford|1|d|t
Hackney North and Stoke Newington|0|m|c
Hackney South and Shoreditch|0|m|c
Halesowen|2|l|c
Halifax|3|m|t
Hamble Valley|1|m|t
Hamilton and Clyde Valley|5|s|r
Hammersmith and Chiswick|0|c|c
Hampstead and Highgate|0|l|c
Harborough, Oadby and Wigston|2|m|t
Harlow|1|m|t
Harpenden and Berkhamsted|1|c|t
Harrogate and Knaresborough|3|d|t
Harrow East|0|c|c
Harrow West|0|c|c
Hartlepool|3|l|t
Harwich and North Essex|1|m|r
Hastings and Rye|1|c|t
Havant|1|m|t
Hayes and Harlington|0|c|t
Hazel Grove|3|d|t
Hemel Hempstead|1|m|t
Hendon|0|c|c
Henley and Thame|1|c|r
Hereford and South Herefordshire|1|c|r
Herne Bay and Sandwich|1|m|t
Hertford and Stortford|1|c|t
Hertsmere|1|c|t
Hexham|3|l|r
Heywood and Middleton North|3|l|t
High Peak|3|l|r
Hinckley and Bosworth|2|c|r
Hitchin|1|m|t
Holborn and St Pancras|0|m|c
Honiton and Sidmouth|1|c|r
Hornchurch and Upminster|0|m|t
Hornsey and Friern Barnet|0|l|c
Horsham|1|c|r
Houghton and Sunderland South|3|l|t
Hove and Portslade|1|l|c
Huddersfield|3|l|t
Huntingdon|2|c|r
Hyndburn|3|l|t
Ilford North|0|l|c
Ilford South|0|m|c
Inverclyde and Renfrewshire West|5|s|t
Inverness, Skye and West Ross-shire|5|s|r
Ipswich|1|l|c
Isle of Wight East|1|c|t
Isle of Wight West|1|c|r
Islington North|0|m|c
Islington South and Finsbury|0|m|c
Jarrow and Gateshead East|3|l|c
Keighley and Ilkley|3|m|t
Kenilworth and Southam|2|c|r
Kensington and Bayswater|0|c|c
Kettering|2|c|r
Kilmarnock and Loudoun|5|s|r
Kingston and Surbiton|0|d|c
Kingston upon Hull East|3|l|c
Kingston upon Hull North and Cottingham|3|l|c
Kingston upon Hull West and Haltemprice|3|l|c
Kingswinford and South Staffordshire|2|m|t
Knowsley|3|m|t
Lagan Valley|6|n|r
Lancaster and Wyre|3|l|r
Leeds Central and Headingley|3|l|c
Leeds East|3|l|t
Leeds North East|3|l|c
Leeds North West|3|l|t
Leeds South|3|l|c
Leeds South West and Morley|3|l|t
Leeds West and Pudsey|3|l|c
Leicester East|2|c|c
Leicester South|2|c|c
Leicester West|2|c|c
Leigh and Atherton|3|l|t
Lewes|1|d|r
Lewisham East|0|c|c
Lewisham North|0|c|c
Lewisham West and East Dulwich|0|c|c
Leyton and Wanstead|0|l|c
Lichfield|2|l|r
Lincoln|2|m|t
Liverpool Garston|3|l|c
Liverpool Riverside|3|l|c
Liverpool Walton|3|m|c
Liverpool Wavertree|3|l|c
Liverpool West Derby|3|l|c
Livingston|5|s|t
Llanelli|4|c|r
Lothian East|5|s|r
Loughborough|2|m|t
Louth and Horncastle|3|c|r
Lowestoft|2|m|t
Luton North|1|l|c
Luton South and South Bedfordshire|1|m|t
Macclesfield|2|l|r
Maidenhead|1|m|t
Maidstone and Malling|1|m|t
Makerfield|3|m|t
Maldon|1|c|r
Manchester Central|3|l|c
Manchester Rusholme|3|l|c
Manchester Withington|3|l|c
Mansfield|2|l|t
Melksham and Devizes|1|c|r
Melton and Syston|2|c|r
Meriden and Solihull East|2|m|t
Merthyr Tydfil and Aberdare|4|l|t
Mid Bedfordshire|1|c|r
Mid Buckinghamshire|1|c|r
Mid Cheshire|2|m|t
Mid Derbyshire|2|m|t
Mid Dorset and North Poole|1|c|r
Mid Dunbartonshire|5|d|t
Mid Leicestershire|2|m|t
Mid Norfolk|2|c|r
Mid Sussex|1|c|t
Mid Ulster|6|n|r
Mid and South Pembrokeshire|4|c|r
Middlesbrough South and East Cleveland|3|l|t
Middlesbrough and Thornaby East|3|l|c
Midlothian|5|s|r
Milton Keynes Central|1|m|t
Milton Keynes North|2|m|t
Mitcham and Morden|0|c|c
Monmouthshire|4|c|r
Montgomeryshire and Glyndwr|4|c|r
Moray West, Nairn and Strathspey|5|s|r
Morecambe and Lunesdale|3|c|r
Motherwell, Wishaw and Carluke|5|s|t
Na h-Eileanan an Iar|5|s|r
Neath and Swansea East|4|l|t
New Forest East|1|c|r
New Forest West|1|c|r
Newark|2|m|r
Newbury|1|c|r
Newcastle upon Tyne Central and West|3|l|c
Newcastle upon Tyne East and Wallsend|3|l|c
Newcastle upon Tyne North|3|l|c
Newcastle-under-Lyme|2|l|t
Newport East|4|l|t
Newport West and Islwyn|4|l|t
Newry and Armagh|6|n|r
Newton Abbot|1|m|t
Newton Aycliffe and Spennymoor|3|l|t
Normanton and Hemsworth|3|l|t
North Antrim|6|n|r
North Ayrshire and Arran|5|s|r
North Bedfordshire|2|c|r
North Cornwall|1|c|r
North Cotswolds|1|c|r
North Devon|1|d|r
North Dorset|1|c|r
North Down|6|n|t
North Durham|3|l|t
North East Cambridgeshire|2|c|r
North East Derbyshire|2|l|t
North East Fife|5|d|r
North East Hampshire|1|c|r
North East Hertfordshire|1|c|r
North East Somerset and Hanham|1|m|t
North Herefordshire|2|g|r
North Norfolk|2|d|r
North Northumberland|3|c|r
North Shropshire|2|c|r
North Somerset|1|c|t
North Warwickshire and Bedworth|2|c|r
North West Cambridgeshire|2|c|r
North West Essex|1|m|r
North West Hampshire|1|c|r
North West Leicestershire|2|c|t
North West Norfolk|2|c|r
Northampton North|2|c|c
Northampton South|2|c|t
Norwich North|2|m|c
Norwich South|2|c|c
Nottingham East|2|l|c
Nottingham North and Kimberley|2|l|c
Nottingham South|2|l|c
Nuneaton|2|l|t
Old Bexley and Sidcup|0|l|c
Oldham East and Saddleworth|3|l|t
Oldham West, Chadderton and Royton|3|l|c
Orkney and Shetland|5|d|r
Orpington|0|m|t
Ossett and Denby Dale|3|m|t
Oxford East|1|l|c
Oxford West and Abingdon|1|d|t
Paisley and Renfrewshire North|5|s|t
Paisley and Renfrewshire South|5|s|t
Peckham|0|m|c
Pendle and Clitheroe|3|m|t
Penistone and Stocksbridge|3|l|r
Penrith and Solway|3|c|r
Perth and Kinross-shire|5|s|r
Peterborough|2|c|t
Plymouth Moor View|1|l|c
Plymouth Sutton and Devonport|1|c|c
Pontefract, Castleford and Knottingley|3|m|t
Pontypridd|4|l|t
Poole|1|c|c
Poplar and Limehouse|0|m|c
Portsmouth North|1|l|c
Portsmouth South|1|l|c
Preston|3|l|c
Putney|0|c|c
Queen's Park and Maida Vale|0|l|c
Rawmarsh and Conisbrough|3|m|t
Rayleigh and Wickford|1|m|t
Reading Central|1|l|c
Reading West and Mid Berkshire|1|c|r
Redcar|3|l|t
Redditch|2|c|t
Reigate|1|c|t
Rhondda and Ogmore|4|l|t
Ribble Valley|3|c|r
Richmond Park|0|d|c
Richmond and Northallerton|3|c|r
Rochdale|3|l|t
Rochester and Strood|1|m|t
Romford|0|l|c
Romsey and Southampton North|1|c|r
Rossendale and Darwen|3|l|t
Rother Valley|3|m|t
Rotherham|3|m|t
Rugby|2|l|t
Ruislip, Northwood and Pinner|0|c|c
Runcorn and Helsby|2|l|t
Runnymede and Weybridge|1|m|t
Rushcliffe|2|c|r
Rutherglen|5|s|c
Rutland and Stamford|2|c|r
Salford|3|l|c
Salisbury|1|c|r
Scarborough and Whitby|3|l|r
Scunthorpe|3|c|r
Sefton Central|3|l|t
Selby|3|c|r
Sevenoaks|1|c|r
Sheffield Brightside and Hillsborough|3|l|c
Sheffield Central|3|l|c
Sheffield Hallam|3|l|t
Sheffield Heeley|3|l|c
Sheffield South East|3|l|t
Sherwood Forest|2|l|r
Shipley|3|m|t
Shrewsbury|2|c|r
Sittingbourne and Sheppey|1|c|t
Skipton and Ripon|3|m|r
Sleaford and North Hykeham|2|m|r
Slough|1|c|c
Smethwick|2|l|c
Solihull West and Shirley|2|l|c
South Antrim|6|n|r
South Basildon and East Thurrock|1|m|t
South Cambridgeshire|2|d|r
South Cotswolds|1|c|r
South Derbyshire|2|c|r
South Devon|1|m|r
South Dorset|1|c|r
South Down|6|n|r
South East Cornwall|1|m|r
South Holland and The Deepings|2|m|r
South Leicestershire|2|c|r
South Norfolk|2|c|r
South Northamptonshire|2|c|r
South Ribble|3|l|t
South Shields|3|l|c
South Shropshire|2|c|r
South Suffolk|1|c|r
South West Devon|1|m|r
South West Hertfordshire|1|m|t
South West Norfolk|2|c|r
South West Wiltshire|1|c|r
Southampton Itchen|1|l|c
Southampton Test|1|l|c
Southend East and Rochford|1|m|t
Southend West and Leigh|1|m|c
Southgate and Wood Green|0|m|c
Southport|3|l|t
Spelthorne|0|m|t
Spen Valley|3|m|t
St Albans|1|d|t
St Austell and Newquay|1|c|r
St Helens North|3|m|t
St Helens South and Whiston|3|m|t
St Ives|1|d|r
St Neots and Mid Cambridgeshire|2|c|r
Stafford|2|l|r
Staffordshire Moorlands|2|c|r
Stalybridge and Hyde|3|l|t
Stevenage|1|m|t
Stirling and Strathallan|5|s|r
Stockport|3|l|c
Stockton North|3|l|t
Stockton West|3|m|t
Stoke-on-Trent Central|2|l|c
Stoke-on-Trent North|2|l|t
Stoke-on-Trent South|2|l|t
Stone, Great Wyrley and Penkridge|2|l|r
Stourbridge|2|l|c
Strangford|6|n|r
Stratford and Bow|0|l|c
Stratford-on-Avon|2|c|r
Streatham and Croydon North|0|c|c
Stretford and Urmston|3|l|c
Stroud|1|m|r
Suffolk Coastal|2|c|r
Sunderland Central|3|l|c
Surrey Heath|1|c|t
Sussex Weald|1|c|r
Sutton Coldfield|2|m|t
Sutton and Cheam|0|d|c
Swansea West|4|p|c
Swindon North|1|m|t
Swindon South|1|l|c
Tamworth|2|l|t
Tatton|2|c|r
Taunton and Wellington|1|c|r
Telford|2|c|t
Tewkesbury|1|c|r
The Wrekin|2|c|r
Thirsk and Malton|3|c|r
Thornbury and Yate|1|d|r
Thurrock|0|m|t
Tipton and Wednesbury|2|l|c
Tiverton and Minehead|1|c|r
Tonbridge|1|c|r
Tooting|0|c|c
Torbay|1|d|c
Torfaen|4|l|t
Torridge and Tavistock|1|c|r
Tottenham|0|m|c
Truro and Falmouth|1|c|r
Tunbridge Wells|1|c|t
Twickenham|0|d|c
Tynemouth|3|l|c
Upper Bann|6|n|r
Uxbridge and South Ruislip|0|c|c
Vale of Glamorgan|4|c|r
Vauxhall and Camberwell Green|0|l|c
Wakefield and Rothwell|3|m|t
Wallasey|3|m|c
Walsall and Bloxwich|2|l|c
Walthamstow|0|l|c
Warrington North|3|l|t
Warrington South|3|l|t
Warwick and Leamington|2|l|t
Washington and Gateshead South|3|m|t
Watford|0|m|c
Waveney Valley|2|g|r
Weald of Kent|1|c|r
Wellingborough and Rushden|2|c|t
Wells and Mendip Hills|1|d|r
Welwyn Hatfield|1|m|t
West Aberdeenshire and Kincardine|5|s|r
West Bromwich|2|l|c
West Dorset|1|c|r
West Dunbartonshire|5|s|t
West Ham and Beckton|0|l|c
West Lancashire|3|c|r
West Suffolk|2|c|r
West Tyrone|6|n|r
West Worcestershire|2|c|r
Westmorland and Lonsdale|3|d|r
Weston-super-Mare|1|c|t
Wetherby and Easingwold|3|c|r
Whitehaven and Workington|3|c|r
Widnes and Halewood|3|l|t
Wigan|3|l|t
Wimbledon|0|d|c
Winchester|1|d|r
Windsor|1|c|t
Wirral West|3|l|t
Witham|1|c|r
Witney|1|c|r
Woking|1|d|t
Wokingham|1|c|t
Wolverhampton North East|2|l|c
Wolverhampton South East|2|l|c
Wolverhampton West|2|l|c
Worcester|2|l|c
Worsley and Eccles|3|m|t
Worthing West|1|c|t
Wrexham|4|c|r
Wycombe|1|c|t
Wyre Forest|2|m|t
Wythenshawe and Sale East|3|l|c
Yeovil|1|d|r
Ynys Môn|4|p|r
York Central|3|l|c
York Outer|3|l|r
`

export const CONSTITUENCIES = ROWS.trim().split('\n').map((row, i) => {
  const [name, region, lean, kind] = row.split('|')
  return { id: `seat_${i + 1}`, name, region: REGIONS[region], lean: LEANS[lean], kind: KINDS[kind] }
})
