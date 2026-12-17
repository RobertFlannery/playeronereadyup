/* Math Legends — Data-Driven Balance, Official Math Schema (JSON/CSV) Importer & Core Rules */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.MathLegendsCore = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";

  const BALANCE_DATA = {"schema_version":"0.1","status":"PROVISIONAL_STARTING_TUNING_NOT_PLAYTESTED","units":{"health":"HP","damage":"raw damage before defenses","time":"seconds","range":"game units","movement_speed":"game units per second"},"global_rules":{"team_size_target":5,"champion_level_cap":10,"respawn_seconds_by_level":[8,9,10,11,12,14,16,18,20,22],"base_health":3200,"base_armor":25,"base_magic_resist":25,"critical_strike_multiplier":1.5,"basic_attack_range_melee":2.2,"basic_attack_range_ranged":8,"vision_radius_default":18,"gold_start":500,"passive_gold_per_second":1.5,"kill_gold_base":180,"assist_gold_base":70,"minion_gold_melee":20,"minion_gold_ranged":16,"minion_gold_siege":55,"tower_health":1900,"tower_armor":90,"tower_damage_per_shot":115,"tower_attack_interval":1.25,"tower_range":13,"minion_health_melee":480,"minion_health_ranged":300,"minion_health_siege":850,"minion_damage_melee":22,"minion_damage_ranged":28,"minion_damage_siege":45,"minion_spawn_interval_seconds":30,"minion_wave_count":{"melee":3,"ranged":3,"siege_every_n_waves":3},"jungle_monster_health_small":650,"jungle_monster_health_large":1800,"neutral_major_objective_health":4200,"neutral_major_objective_team_buff_seconds":90,"math_focus_max":3,"math_focus_gain_correct":1,"math_focus_expire_seconds":45,"math_focus_spell_bonus_percent_per_stack":3,"math_focus_max_spell_bonus_percent":9,"math_focus_wrong_answer_penalty":"none; show supportive feedback and allow retry after short delay","armor_damage_formula":"effective_damage = raw_damage * 100 / (100 + max(0, armor))","negative_armor_formula":"effective_damage = raw_damage * (2 - 100 / (100 - armor)) for armor < 0","damage_order":["raw ability/basic damage","add applicable bonus damage","apply resistance formula","apply shields","subtract health"],"tenacity_rule":"crowd_control_duration = base_duration * (1 - min(0.4, tenacity))","global_cc_duration_cap_seconds":2,"movement_slow_cap_percent":40,"damage_over_time_tick_seconds":1,"damage_over_time_stacking":"refresh duration; do not stack identical named effects unless ability explicitly says otherwise"},"champions":[{"id":"nova","name":"Nova","title":"The Number Knight","role":"fighter","difficulty":"easy","base":{"hp":650,"hp_per_level":85,"mana":300,"mana_per_level":25,"attack_damage":58,"ad_per_level":3.2,"ability_power":0,"armor":34,"armor_per_level":3.2,"magic_resist":30,"mr_per_level":1.8,"attack_speed":0.68,"attack_speed_growth":0.025,"move_speed":5.4,"attack_range":2.2},"passive":{"name":"Balanced Equation","effect":"Every third basic attack deals 20 bonus physical damage and grants a small 25 HP shield for 2 seconds.","trigger_count":3},"abilities":[{"slot":"Q","name":"Equation Strike","type":"dash_strike","damage":"70/100/130/160 + 75% bonus AD","cooldown":8,"cost":45,"range":6,"cc":"none"},{"slot":"W","name":"Royal Guard","type":"shield","damage":"0","shield":"90/130/170/210 + 30% bonus AD","duration":2.5,"cooldown":12,"cost":55},{"slot":"E","name":"Numbered Advance","type":"line_attack","damage":"55/80/105/130 + 65% bonus AD","cooldown":10,"cost":50,"range":7},{"slot":"R","name":"Champion's Equation","type":"empowered_area_strike","damage":"180/260/340 + 100% bonus AD","cooldown":70,"cost":100,"range":5,"cc":"0.6s slow"}]},{"id":"cipher","name":"Cipher","title":"The Math Mage","role":"mage","difficulty":"medium","base":{"hp":540,"hp_per_level":72,"mana":420,"mana_per_level":35,"attack_damage":48,"ad_per_level":2.5,"ability_power":0,"armor":23,"armor_per_level":2.5,"magic_resist":30,"mr_per_level":1.8,"attack_speed":0.62,"attack_speed_growth":0.02,"move_speed":5.3,"attack_range":8},"passive":{"name":"Arcane Sequence","effect":"Hitting an enemy champion with two different abilities within 5 seconds adds 25 bonus magic damage to the next ability."},"abilities":[{"slot":"Q","name":"Infinity Orb","type":"projectile","damage":"85/125/165/205 + 65% AP","cooldown":7,"cost":55,"range":11},{"slot":"W","name":"Fraction Field","type":"zone_slow","damage":"30/45/60/75 + 20% AP per second","duration":2,"slow":25,"cooldown":13,"cost":70,"range":9},{"slot":"E","name":"Algebra Step","type":"short_blink","damage":"0","cooldown":14,"cost":60,"range":5},{"slot":"R","name":"Infinite Storm","type":"area_burst","damage":"190/280/370 + 90% AP","cooldown":75,"cost":120,"range":10,"cc":"0.5s root at center only"}]},{"id":"rumble","name":"Rumble","title":"The Defender","role":"tank","difficulty":"easy","base":{"hp":780,"hp_per_level":105,"mana":280,"mana_per_level":20,"attack_damage":52,"ad_per_level":3,"ability_power":0,"armor":42,"armor_per_level":4,"magic_resist":34,"mr_per_level":2.2,"attack_speed":0.58,"attack_speed_growth":0.02,"move_speed":5,"attack_range":2.2},"passive":{"name":"Stoneheart","effect":"Taking champion damage builds Guard; at 4 stacks, the next ability grants a 60 HP shield. 8-second internal cooldown."},"abilities":[{"slot":"Q","name":"Geometry Shield","type":"team_shield","damage":"0","shield":"100/150/200/250 + 5% bonus HP","duration":3,"cooldown":13,"cost":55,"range":6},{"slot":"W","name":"Shape Slam","type":"cone_attack","damage":"65/95/125/155 + 55% bonus AD","cooldown":9,"cost":50,"range":4,"cc":"0.5s knockback"},{"slot":"E","name":"Wall Construct","type":"deployable_barrier","damage":"0","duration":3,"cooldown":16,"cost":70,"range":7},{"slot":"R","name":"Guardian's Pattern","type":"area_control","damage":"150/220/290 + 45% AP","cooldown":80,"cost":110,"range":7,"cc":"0.8s taunt; bosses immune"}]},{"id":"quill","name":"Quill","title":"The Ranger","role":"marksman","difficulty":"medium","base":{"hp":560,"hp_per_level":76,"mana":330,"mana_per_level":25,"attack_damage":60,"ad_per_level":3.4,"ability_power":0,"armor":25,"armor_per_level":2.7,"magic_resist":28,"mr_per_level":1.7,"attack_speed":0.72,"attack_speed_growth":0.035,"move_speed":5.6,"attack_range":9},"passive":{"name":"Forest Rhythm","effect":"Moving for 3 seconds grants 10% attack speed for the next 2 attacks; 5-second internal cooldown."},"abilities":[{"slot":"Q","name":"Multiplication Volley","type":"multi_arrow","damage":"3 arrows each 35/50/65/80 + 25% bonus AD; later arrows to same target deal 35% damage","cooldown":9,"cost":55,"range":10},{"slot":"W","name":"Rapid Shot","type":"attack_speed_buff","damage":"0","attack_speed_bonus":30,"duration":3,"cooldown":12,"cost":45},{"slot":"E","name":"Leaf Leap","type":"dash","damage":"35/50/65/80 + 35% bonus AD","cooldown":14,"cost":60,"range":5},{"slot":"R","name":"Precision Prism","type":"piercing_line_shot","damage":"170/250/330 + 100% bonus AD","cooldown":75,"cost":100,"range":16}]},{"id":"blaze","name":"Blaze","title":"The Fire Beast","role":"area_mage","difficulty":"medium","base":{"hp":620,"hp_per_level":82,"mana":390,"mana_per_level":30,"attack_damage":54,"ad_per_level":2.8,"ability_power":0,"armor":29,"armor_per_level":2.8,"magic_resist":31,"mr_per_level":1.9,"attack_speed":0.64,"attack_speed_growth":0.022,"move_speed":5.2,"attack_range":5.5},"passive":{"name":"Kindled Spirit","effect":"Abilities apply Ember for 3 seconds; a second different ability consumes Ember for 35 bonus magic damage. 6-second per-target cooldown."},"abilities":[{"slot":"Q","name":"Inferno Burst","type":"area_projectile","damage":"80/120/160/200 + 60% AP","cooldown":8,"cost":60,"range":9},{"slot":"W","name":"Power Flame","type":"cone_burn","damage":"25/40/55/70 + 25% AP per second","duration":2,"cooldown":12,"cost":65,"range":6},{"slot":"E","name":"Dragon Roar","type":"knockback_wave","damage":"60/90/120/150 + 40% AP","cooldown":14,"cost":70,"range":7,"cc":"0.5s knockback"},{"slot":"R","name":"Meteor Shower","type":"delayed_area","damage":"180/270/360 + 85% AP","cooldown":80,"cost":120,"range":11,"warning_time":1.1}]},{"id":"frost","name":"Frost","title":"The Ice Guardian","role":"control_mage","difficulty":"medium","base":{"hp":580,"hp_per_level":78,"mana":400,"mana_per_level":32,"attack_damage":49,"ad_per_level":2.6,"ability_power":0,"armor":27,"armor_per_level":2.6,"magic_resist":32,"mr_per_level":2,"attack_speed":0.62,"attack_speed_growth":0.02,"move_speed":5.25,"attack_range":8},"passive":{"name":"Chill Sequence","effect":"Three separate ability hits on the same target within 6 seconds apply a 0.6s root; 8-second per-target cooldown."},"abilities":[{"slot":"Q","name":"Frozen Equation","type":"ice_projectile","damage":"75/110/145/180 + 60% AP","cooldown":8,"cost":55,"range":10,"cc":"20% slow for 1.5s"},{"slot":"W","name":"Crystal Wall","type":"terrain_barrier","damage":"0","duration":2.5,"cooldown":15,"cost":70,"range":7},{"slot":"E","name":"Glacial Step","type":"ally_shield_dash","damage":"0","shield":"70/100/130/160 + 25% AP","duration":2,"cooldown":13,"cost":60,"range":6},{"slot":"R","name":"Absolute Zero","type":"large_area_control","damage":"160/240/320 + 80% AP","cooldown":85,"cost":120,"range":10,"cc":"0.9s slow field; no hard stun"}]}]};
  const ABILITY_WEIGHTS = {"status":"PROVISIONAL_UNPLAYTESTED_STARTING_VALUES","rank_rules":{"basic_abilities":3,"ultimate":1,"basic_ability_unlock_levels":[1,3,5],"ultimate_unlock_level":6,"champion_level_cap":10},"damage_calculation":"(base_damage_at_rank + bonus_AD * bonus_ad_ratio + AP * ap_ratio) * resistance_multiplier","resistance_multiplier":"100 / (100 + max(0, target_resistance))","damage_types":{"physical":"uses armor","magic":"uses magic resistance","true":"bypasses resistance; avoid except explicitly approved mechanics"},"hit_validation":"Server authoritative. The client may predict visuals but cannot confirm damage, hits, kills, gold, cooldown completion or rewards.","hitbox_unit":"game units","champion_abilities":{"nova":[{"slot":"Q","name":"Equation Strike","damage_type":"physical","base_damage_by_rank":[70,100,130],"bonus_ad_ratio":0.75,"ap_ratio":0,"shape":"dash_melee_sweep","range":6,"width_or_radius":1.3,"cast_time":0.15,"cooldown_seconds":8,"resource_cost":45,"target_cap":3},{"slot":"W","name":"Royal Guard","damage_type":"none","base_damage_by_rank":[0,0,0],"shield_base_by_rank":[90,130,170],"bonus_ad_ratio":0.3,"shield_duration":2.5,"cooldown_seconds":12,"resource_cost":55,"target_cap":1},{"slot":"E","name":"Numbered Advance","damage_type":"physical","base_damage_by_rank":[55,80,105],"bonus_ad_ratio":0.65,"shape":"line_projectile","range":7,"projectile_radius":0.55,"projectile_speed":18,"cooldown_seconds":10,"resource_cost":50,"target_cap":4},{"slot":"R","name":"Champion's Equation","damage_type":"physical","base_damage_by_rank":[180],"bonus_ad_ratio":1,"shape":"circle_slam","range":5,"radius":3.5,"telegraph_seconds":0.7,"cooldown_seconds":70,"resource_cost":100,"slow_percent":20,"slow_seconds":0.6,"target_cap":5}],"cipher":[{"slot":"Q","name":"Infinity Orb","damage_type":"magic","base_damage_by_rank":[85,125,165],"ap_ratio":0.65,"shape":"line_projectile","range":11,"projectile_radius":0.5,"projectile_speed":17,"cooldown_seconds":7,"resource_cost":55,"target_cap":1},{"slot":"W","name":"Fraction Field","damage_type":"magic","base_damage_per_tick_by_rank":[30,45,60],"ap_ratio_per_tick":0.2,"shape":"circle_zone","range":9,"radius":3,"duration_seconds":2,"tick_seconds":1,"slow_percent":25,"cooldown_seconds":13,"resource_cost":70,"target_cap":5},{"slot":"E","name":"Algebra Step","damage_type":"none","base_damage_by_rank":[0,0,0],"shape":"blink","range":5,"cooldown_seconds":14,"resource_cost":60,"target_cap":1},{"slot":"R","name":"Infinite Storm","damage_type":"magic","base_damage_by_rank":[190],"ap_ratio":0.9,"shape":"circle_burst","range":10,"radius":4,"telegraph_seconds":0.9,"cooldown_seconds":75,"resource_cost":120,"center_root_seconds":0.5,"target_cap":5}],"rumble":[{"slot":"Q","name":"Geometry Shield","damage_type":"none","base_damage_by_rank":[0,0,0],"shield_base_by_rank":[100,150,200],"bonus_hp_ratio":0.05,"shape":"ally_target_shield","range":6,"shield_duration":3,"cooldown_seconds":13,"resource_cost":55,"target_cap":3},{"slot":"W","name":"Shape Slam","damage_type":"physical","base_damage_by_rank":[65,95,125],"bonus_ad_ratio":0.55,"shape":"cone","range":4,"cone_degrees":65,"cooldown_seconds":9,"resource_cost":50,"knockback_distance":1.2,"target_cap":5},{"slot":"E","name":"Wall Construct","damage_type":"none","base_damage_by_rank":[0,0,0],"shape":"barrier","range":7,"barrier_length":5,"duration_seconds":3,"cooldown_seconds":16,"resource_cost":70,"target_cap":0},{"slot":"R","name":"Guardian's Pattern","damage_type":"magic","base_damage_by_rank":[150],"ap_ratio":0.45,"shape":"circle_control","range":7,"radius":3.8,"telegraph_seconds":0.8,"cooldown_seconds":80,"resource_cost":110,"taunt_seconds":0.8,"bosses_immune_to_taunt":true,"target_cap":5}],"quill":[{"slot":"Q","name":"Multiplication Volley","damage_type":"physical","base_damage_per_arrow_by_rank":[35,50,65],"bonus_ad_ratio_per_arrow":0.25,"shape":"three_projectiles_spread","range":10,"projectile_radius":0.35,"projectile_speed":22,"same_target_subsequent_arrow_damage_multiplier":0.35,"cooldown_seconds":9,"resource_cost":55,"target_cap":3},{"slot":"W","name":"Rapid Shot","damage_type":"none","base_damage_by_rank":[0,0,0],"attack_speed_bonus_percent":30,"duration_seconds":3,"cooldown_seconds":12,"resource_cost":45,"target_cap":1},{"slot":"E","name":"Leaf Leap","damage_type":"physical","base_damage_by_rank":[35,50,65],"bonus_ad_ratio":0.35,"shape":"dash","range":5,"cooldown_seconds":14,"resource_cost":60,"target_cap":1},{"slot":"R","name":"Precision Prism","damage_type":"physical","base_damage_by_rank":[170],"bonus_ad_ratio":1,"shape":"piercing_line_projectile","range":16,"projectile_radius":0.65,"projectile_speed":25,"cooldown_seconds":75,"resource_cost":100,"target_cap":5}],"blaze":[{"slot":"Q","name":"Inferno Burst","damage_type":"magic","base_damage_by_rank":[80,120,160],"ap_ratio":0.6,"shape":"area_projectile","range":9,"radius":2.8,"projectile_speed":15,"cooldown_seconds":8,"resource_cost":60,"target_cap":5},{"slot":"W","name":"Power Flame","damage_type":"magic","base_damage_per_tick_by_rank":[25,40,55],"ap_ratio_per_tick":0.25,"shape":"cone_burn","range":6,"cone_degrees":60,"duration_seconds":2,"tick_seconds":1,"cooldown_seconds":12,"resource_cost":65,"target_cap":5},{"slot":"E","name":"Dragon Roar","damage_type":"magic","base_damage_by_rank":[60,90,120],"ap_ratio":0.4,"shape":"wave_cone","range":7,"cone_degrees":55,"cooldown_seconds":14,"resource_cost":70,"knockback_distance":1,"target_cap":5},{"slot":"R","name":"Meteor Shower","damage_type":"magic","base_damage_by_rank":[180],"ap_ratio":0.85,"shape":"delayed_circle","range":11,"radius":4,"telegraph_seconds":1.1,"cooldown_seconds":80,"resource_cost":120,"target_cap":5}],"frost":[{"slot":"Q","name":"Frozen Equation","damage_type":"magic","base_damage_by_rank":[75,110,145],"ap_ratio":0.6,"shape":"ice_projectile","range":10,"projectile_radius":0.5,"projectile_speed":17,"slow_percent":20,"slow_seconds":1.5,"cooldown_seconds":8,"resource_cost":55,"target_cap":1},{"slot":"W","name":"Crystal Wall","damage_type":"none","base_damage_by_rank":[0,0,0],"shape":"terrain_barrier","range":7,"barrier_length":5,"duration_seconds":2.5,"cooldown_seconds":15,"resource_cost":70,"target_cap":0},{"slot":"E","name":"Glacial Step","damage_type":"none","base_damage_by_rank":[0,0,0],"shield_base_by_rank":[70,100,130],"ap_ratio":0.25,"shape":"ally_dash_shield","range":6,"shield_duration":2,"cooldown_seconds":13,"resource_cost":60,"target_cap":1},{"slot":"R","name":"Absolute Zero","damage_type":"magic","base_damage_by_rank":[160],"ap_ratio":0.8,"shape":"large_circle_slow_field","range":10,"radius":4.5,"telegraph_seconds":0.8,"duration_seconds":1.5,"slow_percent":35,"cooldown_seconds":85,"resource_cost":120,"hard_stun":false,"target_cap":5}]}};
  const ITEMS_DATA = {"status":"PROVISIONAL_STARTER_ITEMS_NOT_PLAYTESTED","items":[{"id":"swift_boots","name":"Swift Boots","cost":300,"stats":{"move_speed":0.35},"passive":"None"},{"id":"guardian_plate","name":"Guardian Plate","cost":650,"stats":{"hp":180,"armor":12},"passive":"None"},{"id":"arcane_focus","name":"Arcane Focus","cost":700,"stats":{"ability_power":28,"mana":80},"passive":"None"},{"id":"ranger_quiver","name":"Ranger Quiver","cost":700,"stats":{"attack_damage":18,"attack_speed_percent":8},"passive":"None"},{"id":"healing_charm","name":"Healing Charm","cost":550,"stats":{"hp":120,"hp_regen_per_5s":5},"passive":"None"},{"id":"spell_ward","name":"Spell Ward","cost":700,"stats":{"magic_resist":18,"hp":80},"passive":"Once every 45 seconds, gain a 60 HP magic shield for 2 seconds when hit by a champion ability."}]};
  const ECONOMY_DATA = {"status":"PROVISIONAL_STARTER_VALUES","match":{"team_size":5,"lanes":3,"target_duration_minutes":{"min":15,"max":25},"win_condition":"Destroy enemy core","level_cap":10},"waves":{"spawn_every_seconds":30,"melee_minions":3,"ranged_minions":3,"siege_minion_every_waves":3},"rewards":{"melee_minion_gold":20,"ranged_minion_gold":16,"siege_minion_gold":55,"champion_kill_gold":180,"assist_gold":70,"tower_team_gold":100,"major_objective_team_gold":80},"anti_snowball":{"kill_gold_diminishes_for_repeated_kills_on_same_target":true,"comeback_objective_bonuses_capped":true,"no_permanent_math_skill_stat_bonus":true},"match_end":{"post_match_summary":true,"show_learning_skills_practiced":true,"do_not_show_public_individual_math_scores":true}};
  const SAMPLE_PACK = [{"question": "6 × 7 = ?", "answers": ["42", "36", "48", "40"], "correct": "42", "skill": "Multiplication"}, {"question": "15 + 9 = ?", "answers": ["23", "24", "25", "26"], "correct": "24", "skill": "Addition"}, {"question": "36 ÷ 6 = ?", "answers": ["5", "6", "7", "8"], "correct": "6", "skill": "Division"}, {"question": "20 − 8 = ?", "answers": ["10", "11", "12", "13"], "correct": "12", "skill": "Subtraction"}];
  const IAN_4TH_GRADE_PACK = [{"question":"A teacher has 26 kids. She needs to give each kid 3 pencils. Each pack of pencils has 8 pencils. How many packs does the teacher need?","answers":["10","9","8","11"],"correct":"10","skill":"Multi-Step Word Problem","difficulty":"medium","hint":"First multiply 26 × 3 to find total pencils, then divide by 8. If there is a remainder, you need one extra pack!","explanation":"Step 1: 26 × 3 = 78 pencils needed. Step 2: 78 ÷ 8 = 9 R 6. Since 9 packs only hold 72 pencils, the teacher needs 1 more pack, so 10 packs."},{"question":"432 ÷ 4 = ?","answers":["108","18","106","112"],"correct":"108","skill":"Long Division","difficulty":"easy","hint":"Divide 4 ÷ 4 = 1, then 3 ÷ 4 = 0 (bring down 2 to make 32), then 32 ÷ 4 = 8.","explanation":"4 ÷ 4 = 1; bring down 3 (4 goes into 3 zero times); bring down 2 to get 32; 32 ÷ 4 = 8. Answer: 108."},{"question":"587 ÷ 5 = ?","answers":["117 R 2","117","116 R 2","118 R 2"],"correct":"117 R 2","skill":"Long Division","difficulty":"medium","hint":"5 goes into 5 once, into 8 once (remainder 3), and into 37 seven times with 2 left over.","explanation":"5 ÷ 5 = 1; 8 ÷ 5 = 1 R 3; bring down 7 → 37 ÷ 5 = 7 R 2. Check: 117 × 5 + 2 = 587."},{"question":"A coach brings snacks for 18 players. Each player gets 4 granola bars. Each box holds 9 bars. How many boxes does the coach need?","answers":["8","7","9","6"],"correct":"8","skill":"Multi-Step Word Problem","difficulty":"easy","hint":"Multiply 18 × 4 first, then divide by 9.","explanation":"Step 1: 18 × 4 = 72 granola bars. Step 2: 72 ÷ 9 = 8 boxes with no remainder."},{"question":"756 ÷ 6 = ?","answers":["126","124","136","116"],"correct":"126","skill":"Long Division","difficulty":"easy","hint":"6 goes into 7 once (R 1), into 15 twice (R 3), and into 36 six times.","explanation":"7 ÷ 6 = 1 R 1; 15 ÷ 6 = 2 R 3; 36 ÷ 6 = 6. Check: 126 × 6 = 756."},{"question":"4 classes are going on a field trip, with 23 students in each class. Each van holds 7 students. How many vans are needed?","answers":["14","13","12","15"],"correct":"14","skill":"Multi-Step Word Problem","difficulty":"medium","hint":"Find total students (4 × 23), then divide by 7 and round up if there is a remainder.","explanation":"Step 1: 4 × 23 = 92 students. Step 2: 92 ÷ 7 = 13 R 1. The 1 extra student still needs a seat, so 14 vans are needed."},{"question":"829 ÷ 7 = ?","answers":["118 R 3","118","117 R 3","119 R 2"],"correct":"118 R 3","skill":"Long Division","difficulty":"medium","hint":"7 goes into 8 once (R 1), into 12 once (R 5), and into 59 eight times (56) with 3 left.","explanation":"8 ÷ 7 = 1 R 1; 12 ÷ 7 = 1 R 5; 59 ÷ 7 = 8 R 3. Check: 118 × 7 + 3 = 829."},{"question":"Ian buys 7 packs of 15 stickers. He puts 6 stickers on each page of his album. How many pages does he need for all his stickers?","answers":["18","17","16","19"],"correct":"18","skill":"Multi-Step Word Problem","difficulty":"medium","hint":"Multiply 7 × 15 to get total stickers, then divide by 6. Don't forget any leftover stickers need a page!","explanation":"Step 1: 7 × 15 = 105 stickers. Step 2: 105 ÷ 6 = 17 R 3. Those 3 leftover stickers need one more page, so 18 pages."},{"question":"1,248 ÷ 6 = ?","answers":["208","28","218","204"],"correct":"208","skill":"Long Division","difficulty":"medium","hint":"6 goes into 12 twice, into 4 zero times, and into 48 eight times.","explanation":"12 ÷ 6 = 2; 4 ÷ 6 = 0; bring down 8 → 48 ÷ 6 = 8. Check: 208 × 6 = 1,248."},{"question":"2,543 ÷ 8 = ?","answers":["317 R 7","317","318 R 7","316 R 5"],"correct":"317 R 7","skill":"Long Division","difficulty":"hard","hint":"8 goes into 25 three times (R 1), into 14 once (R 6), and into 63 seven times (56) with 7 left.","explanation":"25 ÷ 8 = 3 R 1; 14 ÷ 8 = 1 R 6; 63 ÷ 8 = 7 R 7. Check: 317 × 8 + 7 = 2,543."},{"question":"A craft club has 19 kids. Each kid needs 4 markers. Each box holds 6 markers. How many boxes does the club need?","answers":["13","12","11","14"],"correct":"13","skill":"Multi-Step Word Problem","difficulty":"medium","hint":"Multiply 19 × 4 first, then divide by 6 and round up if there is a remainder.","explanation":"Step 1: 19 × 4 = 76 markers. Step 2: 76 ÷ 6 = 12 R 4. Since 12 boxes only give 72 markers, the club needs 13 boxes."},{"question":"3,415 ÷ 9 = ?","answers":["379 R 4","379","378 R 4","380 R 5"],"correct":"379 R 4","skill":"Long Division","difficulty":"hard","hint":"9 goes into 34 three times (R 7), into 71 seven times (R 8), and into 85 nine times (81) with 4 left.","explanation":"34 ÷ 9 = 3 R 7; 71 ÷ 9 = 7 R 8; 85 ÷ 9 = 9 R 4. Check: 379 × 9 + 4 = 3,415."},{"question":"Maya is planning a party for 22 friends. Each friend gets 2 cupcakes. Each tray holds 6 cupcakes. How many trays does Maya need?","answers":["8","7","6","9"],"correct":"8","skill":"Multi-Step Word Problem","difficulty":"easy","hint":"Find total cupcakes (22 × 2), then divide by 6.","explanation":"Step 1: 22 × 2 = 44 cupcakes. Step 2: 44 ÷ 6 = 7 R 2. Maya needs 1 extra tray for the last 2 cupcakes, so 8 trays."},{"question":"1,852 ÷ 4 = ?","answers":["463","462","453","464"],"correct":"463","skill":"Long Division","difficulty":"medium","hint":"4 goes into 18 four times (R 2), into 25 six times (R 1), and into 12 three times.","explanation":"18 ÷ 4 = 4 R 2; 25 ÷ 4 = 6 R 1; 12 ÷ 4 = 3. Check: 463 × 4 = 1,852."},{"question":"A library buys 6 sets of 14 books. Each shelf holds 9 books. How many shelves are needed to hold all the books?","answers":["10","9","8","11"],"correct":"10","skill":"Multi-Step Word Problem","difficulty":"medium","hint":"Multiply 6 × 14 first, then divide by 9. Any leftover books still need a shelf!","explanation":"Step 1: 6 × 14 = 84 books. Step 2: 84 ÷ 9 = 9 R 3. The last 3 books need one more shelf, so 10 shelves."},{"question":"943 ÷ 3 = ?","answers":["314 R 1","314","313 R 1","315 R 1"],"correct":"314 R 1","skill":"Long Division","difficulty":"easy","hint":"3 goes into 9 three times, into 4 once (R 1), and into 13 four times (12) with 1 left.","explanation":"9 ÷ 3 = 3; 4 ÷ 3 = 1 R 1; 13 ÷ 3 = 4 R 1. Check: 314 × 3 + 1 = 943."}];

  /**
   * Official damage formula from combat_balance_v0_1.json:
   * - non-negative resistance: effective = raw * 100 / (100 + resistance)
   * - negative resistance: effective = raw * (2 - 100 / (100 - resistance))
   */
  function computeEffectiveDamage(rawDamage, resistance) {
    const raw = Math.max(0, Number(rawDamage) || 0);
    const res = Number(resistance) || 0;
    if (res >= 0) return raw * (100 / (100 + res));
    return raw * (2 - 100 / (100 - res));
  }

  function applyMathFocusMultiplier(rawDamage, focusStacks) {
    const stacks = Math.max(0, Math.min(3, Number(focusStacks) || 0));
    return rawDamage * (1 + stacks * 0.03); // max +9% per combat_balance_v0_1.json
  }

  function getChampionBalance(id) {
    const list = BALANCE_DATA.champions || [];
    return list.find(function (c) { return c.id === id; }) || list[0];
  }

  function getChampionWeights(id) {
    return (ABILITY_WEIGHTS.champion_abilities && ABILITY_WEIGHTS.champion_abilities[id]) || [];
  }

  /**
   * Parse RFC-4180 style CSV text into array of objects.
   */
  function parseCsv(text) {
    const rows = [];
    let cur = [], field = "", inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
        else if (ch === '"') { inQuotes = false; }
        else { field += ch; }
      } else {
        if (ch === '"') { inQuotes = true; }
        else if (ch === ",") { cur.push(field); field = ""; }
        else if (ch === "\r") { continue; }
        else if (ch === "\n") { cur.push(field); rows.push(cur); cur = []; field = ""; }
        else { field += ch; }
      }
    }
    if (field.length > 0 || cur.length > 0) { cur.push(field); rows.push(cur); }
    const nonEmpty = rows.filter(function (r) { return r.some(function (c) { return c.trim() !== ""; }); });
    if (nonEmpty.length < 2) return [];
    const headers = nonEmpty[0].map(function (h) { return h.trim().toLowerCase(); });
    return nonEmpty.slice(1).map(function (cols) {
      const obj = {};
      headers.forEach(function (h, idx) { obj[h] = (cols[idx] || "").trim(); });
      if (typeof obj.answers === "string" && obj.answers) {
        obj.answers = obj.answers.split(/[|;]/).map(function (s) { return s.trim(); }).filter(Boolean);
      } else if (typeof obj.choices === "string" && obj.choices) {
        obj.answers = obj.choices.split(/[|;]/).map(function (s) { return s.trim(); }).filter(Boolean);
      }
      return obj;
    });
  }

  /**
   * Validate a question pack supporting BOTH Alpha 1 JSON and official math_integration_schema.json (JSON or CSV).
   * Preserves original IDs, prompt/question wording, answers, and metadata without mutation.
   */
  function validateQuestionPack(data) {
    if (!Array.isArray(data)) {
      return { ok: false, error: "Question pack must be a JSON array or valid CSV table." };
    }
    if (data.length === 0) {
      return { ok: false, error: "Question pack is empty. Add at least one question." };
    }
    const normalized = [];
    for (let i = 0; i < data.length; i++) {
      const q = data[i];
      const idx = i + 1;
      if (!q || typeof q !== "object" || Array.isArray(q)) {
        return { ok: false, error: "Item #" + idx + " is not a valid question object." };
      }
      const promptText = typeof q.prompt === "string" && q.prompt.trim() ? q.prompt : q.question;
      if (typeof promptText !== "string" || promptText.trim() === "") {
        return { ok: false, error: "Item #" + idx + " is missing a non-empty 'question' or 'prompt' string." };
      }
      const rawCorrect = q.correct_answer !== undefined ? q.correct_answer : q.correct;
      if (rawCorrect === undefined || rawCorrect === null || String(rawCorrect).trim() === "") {
        return { ok: false, error: "Item #" + idx + " is missing 'correct' or 'correct_answer'." };
      }
      const correct = String(rawCorrect);
      const rawAnswers = Array.isArray(q.answers) ? q.answers : (Array.isArray(q.choices) ? q.choices : null);
      let answers = null;
      if (rawAnswers && rawAnswers.length >= 2) {
        answers = rawAnswers.map(function (a) { return String(a); });
        const hasMatch = answers.some(function (a) { return a.trim() === correct.trim(); });
        if (!hasMatch) {
          return {
            ok: false,
            error: "Item #" + idx + " ('" + promptText.slice(0, 40) + "') has correct answer '" + correct + "' which does not match any choice in answers."
          };
        }
      } else if (rawAnswers && rawAnswers.length < 2) {
        return { ok: false, error: "Item #" + idx + " needs at least 2 answer choices." };
      }
      normalized.push({
        id: q.id !== undefined ? String(q.id) : "q-" + idx,
        question: promptText,
        prompt: promptText,
        answers: answers, // null means free-text/numeric input (schema answer_type)
        answer_type: q.answer_type || (answers ? "multiple_choice" : "short_text"),
        correct: correct,
        correct_answer: correct,
        subject: q.subject || "mathematics",
        grade_band: q.grade_band || "",
        skill: q.skill_tag || q.skill || "",
        difficulty: q.difficulty || "",
        hint: typeof q.hint === "string" ? q.hint : "",
        explanation: typeof q.explanation === "string" ? q.explanation : "",
        estimated_seconds: Number(q.estimated_seconds) || 12
      });
    }
    return { ok: true, questions: normalized };
  }

  function checkAnswer(questionObj, chosenAnswer) {
    if (!questionObj) return false;
    return String(chosenAnswer).trim().toLowerCase() === String(questionObj.correct).trim().toLowerCase();
  }

  function computeLevel(xp) {
    const safeXp = Math.max(0, Number(xp) || 0);
    return Math.min(10, Math.floor(safeXp / 100) + 1);
  }

  function applyAnswerReward(state, isCorrect) {
    const next = Object.assign({}, state);
    next.totalAnswered = (next.totalAnswered || 0) + 1;
    if (isCorrect) {
      next.totalCorrect = (next.totalCorrect || 0) + 1;
      next.streak = (next.streak || 0) + 1;
      next.bestStreak = Math.max(next.bestStreak || 0, next.streak);
      const bonus = next.streak >= 3 ? 5 : 0;
      next.xp = (next.xp || 0) + 15 + bonus;
      next.coins = (next.coins || 0) + 5 + (next.streak >= 3 ? 2 : 0);
    } else {
      next.streak = 0;
    }
    next.level = computeLevel(next.xp);
    return next;
  }

  function createInputState() {
    const keys = Object.create(null);
    const touch = { up: false, down: false, left: false, right: false, joyX: 0, joyY: 0, joyActive: false };
    function setKey(code, pressed) { keys[code] = !!pressed; }
    function setTouchDir(dir, pressed) { if (dir in touch) touch[dir] = !!pressed; }
    function setJoystick(x, y, active) {
      touch.joyX = Math.max(-1, Math.min(1, Number(x) || 0));
      touch.joyY = Math.max(-1, Math.min(1, Number(y) || 0));
      touch.joyActive = !!active;
    }
    function clearAll() {
      for (const k in keys) keys[k] = false;
      touch.up = touch.down = touch.left = touch.right = false;
      touch.joyX = 0; touch.joyY = 0; touch.joyActive = false;
    }
    function getMoveVector() {
      let dx = 0, dy = 0;
      if (keys.ArrowLeft || keys.KeyA || keys.a || keys.A || touch.left) dx -= 1;
      if (keys.ArrowRight || keys.KeyD || keys.d || keys.D || touch.right) dx += 1;
      if (keys.ArrowUp || keys.KeyW || keys.w || keys.W || touch.up) dy -= 1;
      if (keys.ArrowDown || keys.KeyS || keys.s || keys.S || touch.down) dy += 1;
      if (touch.joyActive && (Math.abs(touch.joyX) > 0.08 || Math.abs(touch.joyY) > 0.08)) {
        dx = touch.joyX; dy = touch.joyY;
      }
      const len = Math.hypot(dx, dy);
      if (len > 1) { dx /= len; dy /= len; }
      return { dx: dx, dy: dy };
    }
    return { setKey, setTouchDir, setJoystick, clearAll, getMoveVector };
  }

  return {
    BALANCE_DATA: BALANCE_DATA,
    ABILITY_WEIGHTS: ABILITY_WEIGHTS,
    ITEMS_DATA: ITEMS_DATA,
    ECONOMY_DATA: ECONOMY_DATA,
    SAMPLE_PACK: SAMPLE_PACK,
    IAN_4TH_GRADE_PACK: IAN_4TH_GRADE_PACK,
    computeEffectiveDamage: computeEffectiveDamage,
    applyMathFocusMultiplier: applyMathFocusMultiplier,
    getChampionBalance: getChampionBalance,
    getChampionWeights: getChampionWeights,
    parseCsv: parseCsv,
    validateQuestionPack: validateQuestionPack,
    checkAnswer: checkAnswer,
    computeLevel: computeLevel,
    applyAnswerReward: applyAnswerReward,
    createInputState: createInputState
  };
});
