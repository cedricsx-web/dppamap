import json, time
PKO, SPM, SUP = 'pko', 'spm', 'sup'
ENV = SPM   # special envoys are a kind of special political presence (flagged sub='envoy')
types=[{"id":PKO,"name":"Peacekeeping operation","color":"#009EDB"},
       {"id":SPM,"name":"Special political mission / other presence","color":"#B07CFF"},
       {"id":SUP,"name":"Support office","color":"#2FBF8F"}]
M=[]
def add(acr,name,typ,start,end,countries,hq="",mandate="",about="",url=""):
    M.append(dict(uid=acr.lower().replace(' ','-').replace('/','-')+'-'+str(start),acronym=acr,name=name,type=typ,start=start,end=end,countries=countries,hq=hq,mandate=mandate,about=about,url=url))
# ---- current peacekeeping operations
add("MINURSO","UN Mission for the Referendum in Western Sahara",PKO,1991,2026,["Western Sahara"],"Laayoune","Mandate expired 31 October 2026 after the Security Council did not renew it; liquidation from 1 November 2026","Monitored the ceasefire between Morocco and the Frente POLISARIO from 1991, reduced the threat of mines and unexploded ordnance, and supported the UN-led political process.","https://minurso.unmissions.org")
add("MINUSCA","UN Multidimensional Integrated Stabilization Mission in the Central African Republic",PKO,2014,None,["Central African Republic"],"Bangui","Extended to 15 November 2027","Protects civilians, supports the peace process and the extension of state authority, and helps create conditions for humanitarian aid.","https://minusca.unmissions.org")
add("MONUSCO","UN Organization Stabilization Mission in the DR Congo",PKO,2010,None,["DR Congo"],"Kinshasa","Current mandate runs to 20 December 2026 (renewal due)","Protects civilians in the eastern provinces, where armed groups including the M23 remain active, and supports stabilization and state institutions. Succeeded MONUC.","https://monusco.unmissions.org")
add("UNDOF","UN Disengagement Observer Force",PKO,1974,None,["Syria"],"Camp Faouar","Extended to 31 December 2026 (renewed every six months)","Supervises the 1974 Disengagement Agreement between Israel and Syria and monitors the area of separation in the Golan.","https://undof.unmissions.org")
add("UNFICYP","UN Peacekeeping Force in Cyprus",PKO,1964,None,["Cyprus","Cyprus (north)"],"Nicosia","Renewed in January 2026 for one year","Maintains the buffer zone between the ceasefire lines and supports the Secretary-General's good offices toward a settlement.","https://unficyp.unmissions.org")
add("UNIFIL","UN Interim Force in Lebanon",PKO,1978,2026,["Lebanon"],"Naqoura","Final mandate ends 31 December 2026; withdrawal during 2027 (Resolution 2790)","Monitors the cessation of hostilities along the Blue Line and supports the Lebanese Armed Forces in southern Lebanon under Resolution 1701 (2006).","https://unifil.unmissions.org")
add("UNISFA","UN Interim Security Force for Abyei",PKO,2011,None,["Sudan","South Sudan"],"Abyei","Extended to November 2027","Protects civilians and humanitarian access in the disputed Abyei area and supports monitoring of the Sudan–South Sudan border.","https://unisfa.unmissions.org")
add("UNMIK","UN Interim Administration Mission in Kosovo",PKO,1999,None,["Kosovo"],"Pristina","Open-ended (Resolution 1244)","Promotes security, stability and respect for human rights in Kosovo and the region, and supports community trust-building.","https://unmik.unmissions.org")
add("UNMISS","UN Mission in South Sudan",PKO,2011,None,["South Sudan"],"Juba","Extended to 30 April 2027","Protects civilians, helps create conditions for humanitarian assistance, and supports the peace agreement and electoral process.","https://unmiss.unmissions.org")
add("UNMOGIP","UN Military Observer Group in India and Pakistan",PKO,1949,None,["India","Pakistan"],"Islamabad / Srinagar","Open-ended","Observes and reports on developments along the Line of Control in Jammu and Kashmir.","https://unmogip.unmissions.org")
add("UNTSO","UN Truce Supervision Organization",PKO,1948,None,["Israel","Lebanon","Syria","Egypt","Jordan"],"Jerusalem","Open-ended","The first UN peacekeeping operation. Its military observers support UNIFIL and UNDOF and keep a presence across the region.","https://untso.unmissions.org")
# ---- past peacekeeping operations
P=lambda *a,**k: add(*a,**k)
P("UNEF I","First UN Emergency Force",PKO,1956,1967,["Egypt"],"Gaza","Ended 1967","The first armed UN peacekeeping force, deployed after the Suez Crisis to supervise the withdrawal of foreign forces.")
P("ONUC","UN Operation in the Congo",PKO,1960,1964,["DR Congo"],"Léopoldville (Kinshasa)","Ended 1964","Large operation after Congo's independence; Secretary-General Dag Hammarskjöld died in 1961 on a mission linked to it.")
P("UNEF II","Second UN Emergency Force",PKO,1973,1979,["Egypt"],"Ismailia","Ended 1979","Supervised the ceasefire between Egypt and Israel after the 1973 war.")
P("UNIIMOG","UN Iran–Iraq Military Observer Group",PKO,1988,1991,["Iran","Iraq"],"Baghdad / Tehran","Ended 1991","Verified the ceasefire at the end of the Iran–Iraq war.")
P("UNTAG","UN Transition Assistance Group",PKO,1989,1990,["Namibia"],"Windhoek","Ended 1990","Supported Namibia's transition to independence through free and fair elections.")
P("UNAVEM I","UN Angola Verification Mission I",PKO,1989,1991,["Angola"],"Luanda","Ended 1991","Verified the withdrawal of Cuban troops from Angola.")
P("UNAVEM II","UN Angola Verification Mission II",PKO,1991,1995,["Angola"],"Luanda","Ended 1995","Monitored the ceasefire and the 1992 elections under the Bicesse Accords.")
P("UNAVEM III","UN Angola Verification Mission III",PKO,1995,1997,["Angola"],"Luanda","Ended 1997","Supported the Lusaka Protocol peace process in Angola.")
P("ONUSAL","UN Observer Mission in El Salvador",PKO,1991,1995,["El Salvador"],"San Salvador","Ended 1995","Verified the peace agreements that ended El Salvador's civil war, including human rights monitoring.")
P("UNIKOM","UN Iraq–Kuwait Observation Mission",PKO,1991,2003,["Iraq","Kuwait"],"Umm Qasr","Ended 2003","Monitored the demilitarized zone between Iraq and Kuwait after the Gulf War.")
P("UNTAC","UN Transitional Authority in Cambodia",PKO,1992,1993,["Cambodia"],"Phnom Penh","Ended 1993","Oversaw the ceasefire and organized the 1993 elections after the Paris Peace Agreements.")
P("UNPROFOR","UN Protection Force",PKO,1992,1995,["Bosnia and Herzegovina","Croatia","Serbia","Montenegro","North Macedonia"],"Zagreb","Ended 1995","Deployed during the wars in the former Yugoslavia (shown on today's borders).")
P("ONUMOZ","UN Operation in Mozambique",PKO,1992,1994,["Mozambique"],"Maputo","Ended 1994","Supported the peace agreement, demobilization and the first multiparty elections.")
P("UNOSOM I","UN Operation in Somalia I",PKO,1992,1993,["Somalia","Somaliland"],"Mogadishu","Ended 1993","Monitored the ceasefire in Mogadishu and protected humanitarian aid.")
P("UNOSOM II","UN Operation in Somalia II",PKO,1993,1995,["Somalia","Somaliland"],"Mogadishu","Ended 1995","Took over from the US-led UNITAF to restore security and support reconciliation during the civil war.")
P("UNOMIG","UN Observer Mission in Georgia",PKO,1993,2009,["Georgia"],"Sukhumi","Ended 2009","Monitored the ceasefire in the Georgian–Abkhaz conflict.")
P("UNAMIR","UN Assistance Mission for Rwanda",PKO,1993,1996,["Rwanda"],"Kigali","Ended 1996","Deployed to support the Arusha Accords; present during the 1994 genocide against the Tutsi.")
P("UNAMSIL","UN Mission in Sierra Leone",PKO,1999,2005,["Sierra Leone"],"Freetown","Ended 2005","Supported disarmament and the end of the civil war in Sierra Leone.")
P("UNTAET","UN Transitional Administration in East Timor",PKO,1999,2002,["Timor-Leste"],"Dili","Ended 2002","Administered East Timor until its independence in 2002.")
P("MONUC","UN Organization Mission in the DR Congo",PKO,1999,2010,["DR Congo"],"Kinshasa","Became MONUSCO in 2010","Monitored the Lusaka ceasefire and grew into one of the largest UN operations.")
P("UNMEE","UN Mission in Ethiopia and Eritrea",PKO,2000,2008,["Ethiopia","Eritrea"],"Asmara / Addis Ababa","Ended 2008","Monitored the ceasefire and the temporary security zone after the 1998–2000 border war.")
P("UNMIL","UN Mission in Liberia",PKO,2003,2018,["Liberia"],"Monrovia","Ended 2018","Supported the peace agreement and helped rebuild security institutions after the civil war.")
P("UNOCI","UN Operation in Côte d'Ivoire",PKO,2004,2017,["Côte d'Ivoire"],"Abidjan","Ended 2017","Supported the peace process and protected civilians during the political crises.")
P("MINUSTAH","UN Stabilization Mission in Haiti",PKO,2004,2017,["Haiti"],"Port-au-Prince","Ended 2017 (followed by MINUJUSTH)","Supported stability, policing and recovery, including after the 2010 earthquake.")
P("ONUB","UN Operation in Burundi",PKO,2004,2006,["Burundi"],"Bujumbura","Ended 2006","Supported the Arusha peace agreement and the 2005 elections.")
P("UNMIS","UN Mission in the Sudan",PKO,2005,2011,["Sudan","South Sudan"],"Khartoum","Ended 2011","Supported the Comprehensive Peace Agreement up to South Sudan's independence.")
P("UNMIT","UN Integrated Mission in Timor-Leste",PKO,2006,2012,["Timor-Leste"],"Dili","Ended 2012","Supported stability and policing after the 2006 crisis.")
P("UNAMID","AU–UN Hybrid Operation in Darfur",PKO,2007,2020,["Sudan"],"El Fasher","Ended 2020","Joint African Union–UN operation protecting civilians in Darfur.")
P("MINURCAT","UN Mission in the Central African Republic and Chad",PKO,2007,2010,["Chad","Central African Republic"],"N'Djamena","Ended 2010","Protected refugees and displaced people in eastern Chad and north-eastern CAR.")
P("UNSMIS","UN Supervision Mission in Syria",PKO,2012,2012,["Syria"],"Damascus","Ended 2012","Short-lived observer mission to monitor a cessation of violence.")
P("MINUSMA","UN Multidimensional Integrated Stabilization Mission in Mali",PKO,2013,2023,["Mali"],"Bamako","Ended 2023 at the request of Mali","Supported the peace agreement and protected civilians; among the most dangerous UN missions.")
P("MINUJUSTH","UN Mission for Justice Support in Haiti",PKO,2017,2019,["Haiti"],"Port-au-Prince","Ended 2019 (followed by BINUH)","Supported rule of law and police development after MINUSTAH.")
# ---- remaining past peacekeeping operations (official UN list of past operations)
P("UNOGIL","UN Observation Group in Lebanon",PKO,1958,1958,["Lebanon"],"Beirut","Ended 1958","Checked that no illegal infiltration of personnel or arms crossed into Lebanon.")
P("UNSF","UN Security Force in West New Guinea",PKO,1962,1963,["Indonesia"],"Hollandia","Ended 1963","Kept peace in West New Guinea (West Irian) during its transfer from the Netherlands to Indonesia.")
P("UNYOM","UN Yemen Observation Mission",PKO,1963,1964,["Yemen"],"Sana'a","Ended 1964","Observed the disengagement agreement between Saudi Arabia and the United Arab Republic in Yemen.")
P("DOMREP","Mission of the Representative of the Secretary-General in the Dominican Republic",PKO,1965,1966,["Dominican Republic"],"Santo Domingo","Ended 1966","Observed the situation and reported on the ceasefire during the Dominican civil war.")
P("UNIPOM","UN India-Pakistan Observation Mission",PKO,1965,1966,["India","Pakistan"],"Lahore / Amritsar","Ended 1966","Supervised the ceasefire along the India–Pakistan border outside Kashmir after the 1965 war.")
P("UNGOMAP","UN Good Offices Mission in Afghanistan and Pakistan",PKO,1988,1990,["Afghanistan","Pakistan"],"Kabul / Islamabad","Ended 1990","Monitored the Geneva Accords and the withdrawal of Soviet troops from Afghanistan.")
P("ONUCA","UN Observer Group in Central America",PKO,1989,1992,["Costa Rica","El Salvador","Guatemala","Honduras","Nicaragua"],"Tegucigalpa","Ended 1992","Verified security commitments of the Esquipulas II agreement and the demobilization of the Nicaraguan Resistance.")
P("UNAMIC","UN Advance Mission in Cambodia",PKO,1991,1992,["Cambodia"],"Phnom Penh","Ended 1992 (followed by UNTAC)","Helped the Cambodian parties keep the ceasefire before UNTAC arrived.")
P("UNMIH","UN Mission in Haiti",PKO,1993,1996,["Haiti"],"Port-au-Prince","Ended 1996","Helped modernize the armed forces and create a new police force in Haiti.")
P("UNOMIL","UN Observer Mission in Liberia",PKO,1993,1997,["Liberia"],"Monrovia","Ended 1997","Worked with ECOMOG to implement the peace agreement in Liberia.")
P("UNOMUR","UN Observer Mission Uganda-Rwanda",PKO,1993,1994,["Uganda","Rwanda"],"Kabale","Ended 1994","Verified that no military assistance crossed from Uganda into Rwanda.")
P("UNASOG","UN Aouzou Strip Observer Group",PKO,1994,1994,["Chad","Libya"],"Aouzou","Ended 1994","Verified the withdrawal of Libyan administration and forces from the Aouzou Strip.")
P("UNMOT","UN Mission of Observers in Tajikistan",PKO,1994,2000,["Tajikistan"],"Dushanbe","Ended 2000","Monitored the ceasefire between the government and the opposition in Tajikistan.")
P("UNCRO","UN Confidence Restoration Operation in Croatia",PKO,1995,1996,["Croatia"],"Zagreb","Ended 1996","Replaced UNPROFOR in Croatia to monitor the ceasefire and the borders.")
P("UNPREDEP","UN Preventive Deployment Force",PKO,1995,1999,["North Macedonia"],"Skopje","Ended 1999","The first preventive UN deployment, monitoring the borders of North Macedonia.")
P("UNMIBH","UN Mission in Bosnia and Herzegovina",PKO,1995,2002,["Bosnia and Herzegovina"],"Sarajevo","Ended 2002","Included the International Police Task Force that reformed the police after the Dayton Agreement.")
P("UNMOP","UN Mission of Observers in Prevlaka",PKO,1996,2002,["Croatia"],"Dubrovnik","Ended 2002","Monitored the demilitarization of the Prevlaka peninsula between Croatia and Yugoslavia.")
P("UNSMIH","UN Support Mission in Haiti",PKO,1996,1997,["Haiti"],"Port-au-Prince","Ended 1997","Helped professionalize the Haitian National Police.")
P("MINUGUA","UN Verification Mission in Guatemala",PKO,1997,1997,["Guatemala"],"Guatemala City","Ended 1997","Verified the ceasefire and demobilization at the end of the Guatemalan civil war.")
P("MONUA","UN Observer Mission in Angola",PKO,1997,1999,["Angola"],"Luanda","Ended 1999","Succeeded UNAVEM III to help consolidate peace in Angola.")
P("UNTMIH","UN Transition Mission in Haiti",PKO,1997,1997,["Haiti"],"Port-au-Prince","Ended 1997","Continued training the Haitian National Police.")
P("MIPONUH","UN Civilian Police Mission in Haiti",PKO,1997,2000,["Haiti"],"Port-au-Prince","Ended 2000","Supported the professionalization of the Haitian National Police.")
P("UNCPSG","UN Civilian Police Support Group",PKO,1998,1998,["Croatia"],"Vukovar","Ended 1998","Monitored the Croatian police in the Danube region after UNTAES.")
P("MINURCA","UN Mission in the Central African Republic",PKO,1998,2000,["Central African Republic"],"Bangui","Ended 2000","Helped maintain security in Bangui and supported the 1998 elections.")
P("UNOMSIL","UN Observer Mission in Sierra Leone",PKO,1998,1999,["Sierra Leone"],"Freetown","Ended 1999 (followed by UNAMSIL)","Monitored disarmament and the security situation in Sierra Leone.")
P("UNMISET","UN Mission of Support in East Timor",PKO,2002,2005,["Timor-Leste"],"Dili","Ended 2005","Supported the new state of Timor-Leste after independence.")
P("MINUCI","UN Mission in Côte d'Ivoire",PKO,2003,2004,["Côte d'Ivoire"],"Abidjan","Ended 2004 (followed by UNOCI)","Political mission with military liaison officers supporting the Linas-Marcoussis Agreement.")
# ---- special political missions & envoys (current)
S=lambda *a,**k: add(*a,**k)
S("UNAMA","UN Assistance Mission in Afghanistan",SPM,2002,None,["Afghanistan"],"Kabul","Renewed by the Security Council","Supports the Afghan people, monitors human rights including the rights of women and girls, and coordinates international assistance.","https://unama.unmissions.org")
S("UNSMIL","UN Support Mission in Libya",SPM,2011,None,["Libya"],"Tripoli","Renewed by the Security Council","Supports an inclusive political process, the ceasefire and unified institutions in Libya.","https://unsmil.unmissions.org")
S("BINUH","UN Integrated Office in Haiti",SPM,2019,None,["Haiti"],"Port-au-Prince","Extended to 31 January 2027","Supports political stability, good governance, human rights and the rule of law in Haiti.","https://binuh.unmissions.org")
S("UNVMC","UN Verification Mission in Colombia",SPM,2017,None,["Colombia"],"Bogotá","Renewed in October 2026 for one year","Verifies implementation of the 2016 Final Peace Agreement, including reintegration of former FARC-EP members and security guarantees.","https://colombia.unmissions.org")
S("UNSCOL","Office of the UN Special Coordinator for Lebanon",SPM,2007,None,["Lebanon"],"Beirut","","Coordinates UN political work in Lebanon and supports implementation of Resolution 1701.","https://unscol.unmissions.org")
S("UNSCO","Office of the UN Special Coordinator for the Middle East Peace Process",SPM,1994,None,["Israel","Palestine"],"Jerusalem","","Represents the Secretary-General in Middle East peace efforts and coordinates UN work for the Palestinian people.","https://unsco.unmissions.org")
S("UNOCA","UN Regional Office for Central Africa",SPM,2011,None,["Gabon"],"Libreville","Regional office (covers Central Africa)","Supports conflict prevention and peacebuilding across the Central African region. Shown at its headquarters.","https://unoca.unmissions.org")
S("UNOWAS","UN Office for West Africa and the Sahel",SPM,2002,None,["Senegal"],"Dakar","Regional office (UNOWA until 2016)","Supports prevention, good offices and peacebuilding across West Africa and the Sahel. Shown at its headquarters.","https://unowas.unmissions.org")
S("UNRCCA","UN Regional Centre for Preventive Diplomacy for Central Asia",SPM,2007,None,["Turkmenistan"],"Ashgabat","Regional office (covers Central Asia)","Helps Central Asian states prevent conflict, including over shared water resources. Shown at its headquarters.","https://unrcca.unmissions.org")
S("Envoy Syria","Office of the Special Envoy of the Secretary-General for Syria",ENV,2012,None,["Syria"],"Geneva / Damascus","","Leads UN mediation toward a political solution in Syria.","https://specialenvoysyria.unmissions.org")
S("Envoy Yemen","Office of the Special Envoy of the Secretary-General for Yemen (OSESGY)",ENV,2012,None,["Yemen"],"Amman","","Leads UN mediation for peace in Yemen; took over remaining UNMHA tasks in 2026.","https://osesgy.unmissions.org")
S("Envoy Great Lakes","Office of the Special Envoy for the Great Lakes Region",ENV,2013,None,["DR Congo","Rwanda","Burundi","Uganda"],"Nairobi","","Supports the Peace, Security and Cooperation Framework for the DRC and the region.","https://ungreatlakes.unmissions.org")
S("Envoy Myanmar","Special Envoy of the Secretary-General on Myanmar",ENV,2018,None,["Myanmar"],"","","Good offices toward a peaceful and inclusive resolution of the crisis in Myanmar.")
S("Envoy W. Sahara","Personal Envoy of the Secretary-General for Western Sahara",ENV,1997,2026,["Western Sahara"],"","Ended 2026","Facilitated the political process on Western Sahara alongside MINURSO; ended with it in 2026.")
S("Envoy Sudan","Personal Envoy of the Secretary-General for Sudan",ENV,2023,None,["Sudan"],"","","Good offices to help end the war that began in April 2023.")
# ---- support offices (Department of Operational Support)
S("UNSOA","UN Support Office for AMISOM",SUP,2009,2015,["Somalia"],"Nairobi","Ended 2015 (followed by UNSOS)","Delivered the UN logistics support package to the African Union Mission in Somalia (AMISOM).")
S("UNSOS","UN Support Office in Somalia",SUP,2015,None,["Somalia"],"Mogadishu","Renewed by the Security Council","Provides logistical and operational support to the African Union mission in Somalia (now AUSSOM), the UN mission in Somalia and Somali security forces in joint operations.","https://unsos.unmissions.org")
S("UNSOH","UN Support Office in Haiti",SUP,2025,None,["Haiti"],"Port-au-Prince","Established by resolution 2793 (2025); fully operational since 1 April 2026","Provides logistical and operational support to the Gang Suppression Force, BINUH, the Haitian National Police and the Haitian armed forces in joint operations with the force, and technical support to the OAS.","https://unsoh.unmissions.org")
# ---- past special political missions
S("UN Mediator","UN Mediator in Palestine",ENV,1948,1949,["Israel","Palestine"],"","Ended 1949","The very first UN political mission. Count Folke Bernadotte was assassinated in 1948; Ralph Bunche completed the armistice agreements and received the Nobel Peace Prize.")
S("UNAMI","UN Assistance Mission for Iraq",SPM,2003,2025,["Iraq"],"Baghdad","Concluded 31 December 2025","Supported political dialogue, elections, human rights and recovery in Iraq for over two decades.","https://iraq.un.org")
S("UNIOGBIS","UN Integrated Peacebuilding Office in Guinea-Bissau",SPM,2010,2020,["Guinea-Bissau"],"Bissau","Ended 2020","Supported peacebuilding and political stability in Guinea-Bissau.")
S("UNSOM","UN Assistance Mission in Somalia",SPM,2013,2024,["Somalia","Somaliland"],"Mogadishu","Became UNTMIS in November 2024","Supported governance, rule of law and state-building in Somalia.")
S("UNTMIS","UN Transitional Assistance Mission in Somalia",SPM,2024,2026,["Somalia","Somaliland"],"Mogadishu","Ceased operations 31 October 2026","Two-year transition handing UNSOM's functions to Somali authorities and the UN country team.","https://untmis.unmissions.org")
S("UNMHA","UN Mission to Support the Hudaydah Agreement",SPM,2019,2026,["Yemen"],"Hudaydah","Concluded 31 March 2026","Supported the Hudaydah Agreement; residual tasks moved to the Special Envoy's office.","https://unmha.unmissions.org")
S("UNITAMS","UN Integrated Transition Assistance Mission in Sudan",SPM,2020,2024,["Sudan"],"Khartoum","Ended 2024","Supported Sudan's political transition; closed after war broke out in 2023.")

# ---- UNTAES (in the user's Chapter VII list, missing from the map)
add("UNTAES","UN Transitional Administration for Eastern Slavonia, Baranja and Western Sirmium",PKO,1996,1998,["Croatia"],"Vukovar","Ended 1998","Administered Eastern Slavonia during its peaceful reintegration into Croatia.")

# ---- resolutions: (number, year, kind[, body, note])   kind: creation | renewal | final | ch7 | end | other
R={
 "UNTSO":[("50",1948,"creation")],
 "UNMOGIP":[("47",1948,"creation")],
 "UNFICYP":[("186",1964,"creation"),("2771",2025,"renewal"),("2815",2026,"renewal","S","to 31 Jan 2027")],
 "UNDOF":[("350",1974,"creation"),("2811",2025,"renewal"),("2824",2026,"renewal","S","to 31 Dec 2026")],
 "UNIFIL":[("425",1978,"creation"),("426",1978,"creation"),("1701",2006,"other","S","expanded mandate"),("2790",2025,"final","S","final extension to 31 Dec 2026, withdrawal in 2027")],
 "MINURSO":[("690",1991,"creation"),("2797",2025,"renewal","S","to 31 Oct 2026 — not renewed in Oct 2026")],
 "UNMIK":[("1244",1999,"creation")],
 "MONUSCO":[("1925",2010,"creation"),("2765",2024,"renewal"),("2808",2025,"renewal","S","to 20 Dec 2026")],
 "UNISFA":[("1990",2011,"creation"),("2802",2025,"renewal"),("2838",2026,"renewal","S","to 15 Nov 2027")],
 "UNMISS":[("1996",2011,"creation"),("2779",2025,"renewal"),("2820",2026,"renewal","S","to 30 Apr 2027")],
 "MINUSCA":[("2149",2014,"creation"),("2800",2025,"renewal"),("2836",2026,"renewal","S","to 15 Nov 2027")],
 "UNEF I":[("1000(ES-I)",1956,"creation","GA","General Assembly")],
 "ONUC":[("143",1960,"creation")],
 "UNEF II":[("340",1973,"creation")],
 "UNIIMOG":[("619",1988,"creation")],
 "UNTAG":[("435",1978,"other","S","settlement plan"),("632",1989,"creation")],
 "UNAVEM I":[("626",1988,"creation")], "UNAVEM II":[("696",1991,"creation")], "UNAVEM III":[("976",1995,"creation")], "MONUA":[("1118",1997,"creation")],
 "UNOGIL":[("128",1958,"creation")], "UNSF":[("1752(XVII)",1962,"creation","GA","General Assembly")], "UNYOM":[("179",1963,"creation")], "DOMREP":[("203",1965,"creation")],
 "UNIPOM":[("211",1965,"creation")], "UNGOMAP":[("622",1988,"creation")], "ONUCA":[("644",1989,"creation")], "UNAMIC":[("717",1991,"creation")], "UNMIH":[("867",1993,"creation")],
 "UNOMIL":[("866",1993,"creation")], "UNOMUR":[("846",1993,"creation")], "UNASOG":[("915",1994,"creation")], "UNMOT":[("968",1994,"creation")], "UNCRO":[("981",1995,"creation")],
 "UNPREDEP":[("983",1995,"creation")], "UNMIBH":[("1035",1995,"creation")], "UNMOP":[("1038",1996,"creation")], "UNSMIH":[("1063",1996,"creation")], "MINUGUA":[("1094",1997,"creation")],
 "UNTMIH":[("1123",1997,"creation")], "MIPONUH":[("1141",1997,"creation")], "UNCPSG":[("1145",1997,"creation")], "MINURCA":[("1159",1998,"creation")], "UNOMSIL":[("1181",1998,"creation")],
 "UNMISET":[("1410",2002,"creation")], "MINUCI":[("1479",2003,"creation")],
 "ONUSAL":[("693",1991,"creation")],
 "UNIKOM":[("689",1991,"creation")],
 "UNTAC":[("745",1992,"creation")],
 "UNPROFOR":[("743",1992,"creation")],
 "ONUMOZ":[("797",1992,"creation")],
 "UNOSOM I":[("751",1992,"creation")], "UNOSOM II":[("814",1993,"creation")],
 "UNOMIG":[("858",1993,"creation")],
 "UNAMIR":[("872",1993,"creation")],
 "UNTAES":[("1037",1996,"creation")],
 "UNAMSIL":[("1270",1999,"creation")],
 "UNTAET":[("1272",1999,"creation")],
 "MONUC":[("1279",1999,"creation")],
 "UNMEE":[("1312",2000,"creation")],
 "UNMIL":[("1509",2003,"creation")],
 "UNOCI":[("1528",2004,"creation")],
 "MINUSTAH":[("1542",2004,"creation")],
 "ONUB":[("1545",2004,"creation")],
 "UNMIS":[("1590",2005,"creation")],
 "UNMIT":[("1704",2006,"creation")],
 "UNAMID":[("1769",2007,"creation")],
 "MINURCAT":[("1778",2007,"creation")],
 "UNSMIS":[("2043",2012,"creation")],
 "MINUSMA":[("2100",2013,"creation"),("2690",2023,"end","S","termination")],
 "MINUJUSTH":[("2350",2017,"creation")],
 "UNAMA":[("1401",2002,"creation"),("2818",2026,"renewal","S","3 months"),("2822",2026,"renewal","S","to 17 Jun 2027")],
 "UNSMIL":[("2009",2011,"creation"),("2542",2020,"other","S","current mandate"),("2796",2025,"renewal","S","to 31 Oct 2026")],
 "BINUH":[("2476",2019,"creation"),("2785",2025,"renewal"),("2814",2026,"renewal","S","to 31 Jan 2027")],
 "UNVMC":[("2366",2017,"creation"),("2798",2025,"renewal"),("2833",2026,"renewal","S","to Oct 2027")],
 "UN Mediator":[("186(S-2)",1948,"creation","GA","General Assembly")],
 "UNAMI":[("1500",2003,"creation"),("2732",2024,"final","S","final extension to 31 Dec 2025")],
 "UNIOGBIS":[("1876",2009,"creation")],
 "UNSOM":[("2102",2013,"creation")],
 "UNTMIS":[("2753",2024,"creation")],
 "UNSOA":[("1863",2009,"creation"),("2245",2015,"end","S","replaced by UNSOS")],
 "UNSOS":[("2245",2015,"creation")],
 "UNSOH":[("2793",2025,"creation")],
 "UNMHA":[("2452",2019,"creation")],
 "UNITAMS":[("2524",2020,"creation")],
}
by={m["acronym"]:m for m in M}
for k,v in R.items():
    m=by[k]; m["resolutions"]=[dict(num=r[0],year=r[1],kind=r[2],body=(r[3] if len(r)>3 else "S"),note=(r[4] if len(r)>4 else "")) for r in v]
for m in M: m.setdefault("resolutions",[]); m.setdefault("ch7","")
for m in M:
    if m['acronym'].startswith('Envoy ') or m['acronym']=='UN Mediator': m['sub']='envoy'
# mandate texts updated from the 2026 renewals
by["UNSMIL"]["mandate"]="Renewed in October 2026 to 31 October 2027"
by["UNAMA"]["mandate"]="Extended to 17 June 2027"
by["UNVMC"]["mandate"]="Renewed in October 2026 for one year"
by["UNFICYP"]["mandate"]="Extended to 31 January 2027"

# ---- user's Chapter VII file
import re
C7=json.load(open("ch7.json"))
FIXN={"Bosnia and Herz.":"Bosnia and Herzegovina","Dem. Rep. Congo":"DR Congo","Central African Rep.":"Central African Republic"}
types+=C7["types"]
for m in C7["missions"]:
    m=dict(m); m["countries"]=[FIXN.get(c,c) for c in m["countries"]]
    r=re.search(r"Résolution (\d+) \((\d{4})\)",m.get("mandate",""))
    m["resolutions"]=[dict(num=r.group(1),year=int(r.group(2)),kind="authorization",body="S",note="")] if r else []
    txt=(m.get("about","")+" "+m.get("mandate","")).lower()
    m["ch7"]="implicit" if ("non cité" in txt or "implicite" in txt or "a posteriori" in txt) else "yes"
    if m["url"].startswith("https://undocs.org/"): m["url"]=""      # the resolution link is shown in the Resolutions list
    M.append(m)
# Chapter VII status of UN operations (user's list): acronym -> (resolution, year, note)
ALIAS={}
for acr,(num,yr,note) in C7["chapter7_un_ops"].items():
    m=by.get(ALIAS.get(acr,acr))
    if not m: print("ch7: not found",acr); continue
    m["ch7"]={"en partie":"partial","non cité":"implicit"}.get(note,"yes")
    if not any(r["num"]==str(num) for r in m["resolutions"]):
        m["resolutions"].append(dict(num=str(num),year=yr,kind="ch7",body="S",note=""))
    else:
        for r in m["resolutions"]:
            if r["num"]==str(num) and r["kind"]=="creation": r["note"]=(r["note"]+" · " if r["note"] else "")+"Chapter VII"
for m in M: m["resolutions"].sort(key=lambda r:(r["year"],r["num"]))

# ---- UN sanctions regimes
import sys; sys.path.insert(0,'i18n'); import sanctions
types.append({"id":"sanc","name":"UN sanctions regime (Chapter VII)","color":"#C77D3A"})
for e in sanctions.entries():
    t=e['tr']['en']
    M.append(dict(uid='sanc-'+e['key']+'-'+str(e['start']),acronym=t['acronym'],name=t['name'],type='sanc',start=e['start'],end=e['end'],countries=e['countries'],hq='',mandate=e['mandate'],about=t['about'],url=e['url'],resolutions=e['res'],ch7='yes',skey=e['key']))
json.dump({"version":2,"dataVersion":4,"savedAt":0,"types":types,"missions":M},open('data.json','w'),ensure_ascii=False,indent=1)
print(len(M))
