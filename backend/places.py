import math

TOWNS_BY_REGION = {
    "hp": [
        {"name": "Shimla", "lat": 31.1048, "lon": 77.1734, "district": "Shimla"},
        {"name": "Manali", "lat": 32.2396, "lon": 77.1887, "district": "Kullu"},
        {"name": "Kullu", "lat": 31.9579, "lon": 77.1095, "district": "Kullu"},
        {"name": "Dharamshala", "lat": 32.2190, "lon": 76.3234, "district": "Kangra"},
        {"name": "Solan", "lat": 30.9045, "lon": 77.0967, "district": "Solan"},
        {"name": "Mandi", "lat": 31.7087, "lon": 76.9318, "district": "Mandi"},
        {"name": "Bilaspur", "lat": 31.3260, "lon": 76.7594, "district": "Bilaspur"},
        {"name": "Chamba", "lat": 32.5534, "lon": 76.1258, "district": "Chamba"},
        {"name": "Dalhousie", "lat": 32.5387, "lon": 75.9710, "district": "Chamba"},
        {"name": "Kangra", "lat": 32.0998, "lon": 76.2691, "district": "Kangra"},
        {"name": "Palampur", "lat": 32.1109, "lon": 76.5363, "district": "Kangra"},
        {"name": "Hamirpur", "lat": 31.6862, "lon": 76.5213, "district": "Hamirpur"},
        {"name": "Una", "lat": 31.4685, "lon": 76.2708, "district": "Una"},
        {"name": "Nahan", "lat": 30.5599, "lon": 77.2955, "district": "Sirmaur"},
        {"name": "Paonta Sahib", "lat": 30.4398, "lon": 77.6245, "district": "Sirmaur"},
        {"name": "Keylong", "lat": 32.5710, "lon": 77.0320, "district": "Lahaul & Spiti"},
        {"name": "Kaza", "lat": 32.2276, "lon": 78.0710, "district": "Lahaul & Spiti"},
        {"name": "Kalpa", "lat": 31.5388, "lon": 78.2792, "district": "Kinnaur"},
        {"name": "Reckong Peo", "lat": 31.5407, "lon": 78.2750, "district": "Kinnaur"},
        {"name": "Rampur Bushahr", "lat": 31.4497, "lon": 77.6309, "district": "Shimla"},
        {"name": "Jibhi / Banjar", "lat": 31.6366, "lon": 77.3486, "district": "Kullu"},
        {"name": "Kasauli", "lat": 30.9013, "lon": 76.9649, "district": "Solan"},
        {"name": "Sundernagar", "lat": 31.5333, "lon": 76.8833, "district": "Mandi"},
        {"name": "Rohru", "lat": 31.2045, "lon": 77.7525, "district": "Shimla"},
        {"name": "Joginder Nagar", "lat": 31.9833, "lon": 76.7667, "district": "Mandi"},
        {"name": "Baijnath", "lat": 32.0533, "lon": 76.6486, "district": "Kangra"}
    ],
    "uk": [
        {"name": "Dehradun", "lat": 30.3165, "lon": 78.0322, "district": "Dehradun"},
        {"name": "Rishikesh", "lat": 30.0869, "lon": 78.2676, "district": "Dehradun"},
        {"name": "Haridwar", "lat": 29.9457, "lon": 78.1642, "district": "Haridwar"},
        {"name": "Nainital", "lat": 29.3919, "lon": 79.4542, "district": "Nainital"},
        {"name": "Mussoorie", "lat": 30.4598, "lon": 78.0644, "district": "Dehradun"},
        {"name": "Haldwani", "lat": 29.2183, "lon": 79.5130, "district": "Nainital"},
        {"name": "Almora", "lat": 29.5971, "lon": 79.6591, "district": "Almora"},
        {"name": "Ranikhet", "lat": 29.6434, "lon": 79.4322, "district": "Almora"},
        {"name": "Pithoragarh", "lat": 29.5829, "lon": 80.2182, "district": "Pithoragarh"},
        {"name": "Chamoli / Gopeshwar", "lat": 30.4133, "lon": 79.3242, "district": "Chamoli"},
        {"name": "Joshimath", "lat": 30.5564, "lon": 79.5661, "district": "Chamoli"},
        {"name": "Badrinath", "lat": 30.7433, "lon": 79.4938, "district": "Chamoli"},
        {"name": "Kedarnath", "lat": 30.7352, "lon": 79.0669, "district": "Rudraprayag"},
        {"name": "Rudraprayag", "lat": 30.2844, "lon": 78.9811, "district": "Rudraprayag"},
        {"name": "Srinagar (Garhwal)", "lat": 30.2229, "lon": 78.7844, "district": "Pauri Garhwal"},
        {"name": "Pauri", "lat": 30.1472, "lon": 78.7806, "district": "Pauri Garhwal"},
        {"name": "New Tehri", "lat": 30.3800, "lon": 78.4800, "district": "Tehri Garhwal"},
        {"name": "Uttarkashi", "lat": 30.7268, "lon": 78.4354, "district": "Uttarkashi"},
        {"name": "Barkot", "lat": 30.8122, "lon": 78.2089, "district": "Uttarkashi"},
        {"name": "Roorkee", "lat": 29.8543, "lon": 77.8880, "district": "Haridwar"},
        {"name": "Kotdwar", "lat": 29.7464, "lon": 78.5284, "district": "Pauri Garhwal"},
        {"name": "Kausani", "lat": 29.8447, "lon": 79.5964, "district": "Bageshwar"},
        {"name": "Champawat", "lat": 29.3347, "lon": 80.0911, "district": "Champawat"},
        {"name": "Bageshwar", "lat": 29.8406, "lon": 79.7694, "district": "Bageshwar"}
    ],
    "assam": [
        {"name": "Guwahati", "lat": 26.1445, "lon": 91.7362, "district": "Kamrup Metro"},
        {"name": "Dispur", "lat": 26.1408, "lon": 91.7907, "district": "Kamrup Metro"},
        {"name": "Jorhat", "lat": 26.7509, "lon": 94.2037, "district": "Jorhat"},
        {"name": "Golaghat", "lat": 26.5186, "lon": 93.9669, "district": "Golaghat"},
        {"name": "Bokakhat / Kaziranga", "lat": 26.6186, "lon": 93.5936, "district": "Golaghat"},
        {"name": "Dibrugarh", "lat": 27.4728, "lon": 94.9120, "district": "Dibrugarh"},
        {"name": "Silchar", "lat": 24.8333, "lon": 92.7789, "district": "Cachar"},
        {"name": "Tezpur", "lat": 26.6528, "lon": 92.7926, "district": "Sonitpur"},
        {"name": "Nagaon", "lat": 26.3466, "lon": 92.6840, "district": "Nagaon"},
        {"name": "Tinsukia", "lat": 27.4922, "lon": 95.3537, "district": "Tinsukia"},
        {"name": "Sivasagar", "lat": 26.9826, "lon": 94.6322, "district": "Sivasagar"},
        {"name": "Bongaigaon", "lat": 26.5022, "lon": 90.5436, "district": "Bongaigaon"},
        {"name": "Barpeta", "lat": 26.3211, "lon": 91.0069, "district": "Barpeta"},
        {"name": "Dhubri", "lat": 26.0197, "lon": 89.9744, "district": "Dhubri"},
        {"name": "Goalpara", "lat": 26.1772, "lon": 90.6247, "district": "Goalpara"},
        {"name": "Diphu", "lat": 25.8453, "lon": 93.4319, "district": "Karbi Anglong"},
        {"name": "North Lakhimpur", "lat": 27.2356, "lon": 94.1039, "district": "Lakhimpur"},
        {"name": "Dhemaji", "lat": 27.4811, "lon": 94.5822, "district": "Dhemaji"},
        {"name": "Morigaon", "lat": 26.2575, "lon": 92.3436, "district": "Morigaon"},
        {"name": "Mangaldai", "lat": 26.4358, "lon": 92.0336, "district": "Darrang"}
    ],
    "arunachal": [
        {"name": "Itanagar", "lat": 27.0844, "lon": 93.6053, "district": "Papum Pare"},
        {"name": "Naharlagun", "lat": 27.1067, "lon": 93.6961, "district": "Papum Pare"},
        {"name": "Tawang", "lat": 27.5861, "lon": 91.8594, "district": "Tawang"},
        {"name": "Pasighat", "lat": 28.0667, "lon": 95.3333, "district": "East Siang"},
        {"name": "Ziro", "lat": 27.6300, "lon": 93.8300, "district": "Lower Subansiri"},
        {"name": "Bomdila", "lat": 27.2644, "lon": 92.4222, "district": "West Kameng"},
        {"name": "Along / Aalo", "lat": 28.1694, "lon": 94.8028, "district": "West Siang"},
        {"name": "Tezu", "lat": 27.9167, "lon": 96.1667, "district": "Lohit"},
        {"name": "Roing", "lat": 28.1400, "lon": 95.8300, "district": "Lower Dibang Valley"},
        {"name": "Changlang", "lat": 27.1200, "lon": 95.7300, "district": "Changlang"},
        {"name": "Daporijo", "lat": 27.9800, "lon": 94.2200, "district": "Upper Subansiri"}
    ],
    "jk": [
        {"name": "Srinagar", "lat": 34.0837, "lon": 74.7973, "district": "Srinagar"},
        {"name": "Jammu", "lat": 32.7266, "lon": 74.8570, "district": "Jammu"},
        {"name": "Anantnag", "lat": 33.7311, "lon": 75.1522, "district": "Anantnag"},
        {"name": "Baramulla", "lat": 34.2008, "lon": 74.3475, "district": "Baramulla"},
        {"name": "Udhampur", "lat": 32.9264, "lon": 75.1416, "district": "Udhampur"},
        {"name": "Gulmarg", "lat": 34.0484, "lon": 74.3805, "district": "Baramulla"},
        {"name": "Pahalgam", "lat": 34.0159, "lon": 75.3147, "district": "Anantnag"},
        {"name": "Sonamarg", "lat": 34.3014, "lon": 75.2947, "district": "Ganderbal"},
        {"name": "Katra", "lat": 32.9922, "lon": 74.9317, "district": "Reasi"},
        {"name": "Patnitop", "lat": 33.0889, "lon": 75.3283, "district": "Udhampur"},
        {"name": "Doda", "lat": 33.1458, "lon": 75.5458, "district": "Doda"},
        {"name": "Kishtwar", "lat": 33.3139, "lon": 75.7667, "district": "Kishtwar"},
        {"name": "Ramban", "lat": 33.2422, "lon": 75.2411, "district": "Ramban"},
        {"name": "Banihal", "lat": 33.5000, "lon": 75.2000, "district": "Ramban"},
        {"name": "Poonch", "lat": 33.7667, "lon": 74.1000, "district": "Poonch"},
        {"name": "Rajouri", "lat": 33.3719, "lon": 74.3119, "district": "Rajouri"},
        {"name": "Kupwara", "lat": 34.5264, "lon": 74.2567, "district": "Kupwara"},
        {"name": "Pulwama", "lat": 33.8719, "lon": 74.8967, "district": "Pulwama"},
        {"name": "Leh", "lat": 34.1526, "lon": 77.5771, "district": "Leh (Ladakh)"},
        {"name": "Kargil", "lat": 34.5539, "lon": 76.1349, "district": "Kargil (Ladakh)"}
    ],
    "rajasthan": [
        {"name": "Jaipur", "lat": 26.9124, "lon": 75.7873, "district": "Jaipur"},
        {"name": "Jodhpur", "lat": 26.2389, "lon": 73.0243, "district": "Jodhpur"},
        {"name": "Udaipur", "lat": 24.5854, "lon": 73.7125, "district": "Udaipur"},
        {"name": "Kota", "lat": 25.2138, "lon": 75.8648, "district": "Kota"},
        {"name": "Bikaner", "lat": 28.0229, "lon": 73.3119, "district": "Bikaner"},
        {"name": "Ajmer", "lat": 26.4499, "lon": 74.6399, "district": "Ajmer"},
        {"name": "Pushkar", "lat": 26.4889, "lon": 74.5511, "district": "Ajmer"},
        {"name": "Mount Abu", "lat": 24.5925, "lon": 72.7156, "district": "Sirohi"},
        {"name": "Jaisalmer", "lat": 26.9157, "lon": 70.9083, "district": "Jaisalmer"},
        {"name": "Alwar", "lat": 27.5530, "lon": 76.6346, "district": "Alwar"},
        {"name": "Bhilwara", "lat": 25.3472, "lon": 74.6408, "district": "Bhilwara"},
        {"name": "Bharatpur", "lat": 27.2152, "lon": 77.5030, "district": "Bharatpur"},
        {"name": "Sikar", "lat": 27.6094, "lon": 75.1398, "district": "Sikar"},
        {"name": "Pali", "lat": 25.7711, "lon": 73.3236, "district": "Pali"},
        {"name": "Chittorgarh", "lat": 24.8887, "lon": 74.6269, "district": "Chittorgarh"},
        {"name": "Barmer", "lat": 25.7532, "lon": 71.4181, "district": "Barmer"}
    ],
    "punjab": [
        {"name": "Amritsar", "lat": 31.6340, "lon": 74.8723, "district": "Amritsar"},
        {"name": "Ludhiana", "lat": 30.9010, "lon": 75.8573, "district": "Ludhiana"},
        {"name": "Jalandhar", "lat": 31.3260, "lon": 75.5762, "district": "Jalandhar"},
        {"name": "Patiala", "lat": 30.3398, "lon": 76.3869, "district": "Patiala"},
        {"name": "Bathinda", "lat": 30.2110, "lon": 74.9455, "district": "Bathinda"},
        {"name": "Mohali / SAS Nagar", "lat": 30.7046, "lon": 76.7179, "district": "Mohali"},
        {"name": "Hoshiarpur", "lat": 31.5273, "lon": 75.9142, "district": "Hoshiarpur"},
        {"name": "Pathankot", "lat": 32.2689, "lon": 75.6528, "district": "Pathankot"},
        {"name": "Moga", "lat": 30.8165, "lon": 75.1717, "district": "Moga"},
        {"name": "Firozpur", "lat": 30.9237, "lon": 74.6114, "district": "Firozpur"},
        {"name": "Gurdaspur", "lat": 32.0419, "lon": 75.4053, "district": "Gurdaspur"},
        {"name": "Khanna", "lat": 30.7071, "lon": 76.2167, "district": "Ludhiana"},
        {"name": "Fazilka", "lat": 30.4037, "lon": 74.0254, "district": "Fazilka"},
        {"name": "Kapurthala", "lat": 31.3800, "lon": 75.3800, "district": "Kapurthala"},
        {"name": "Muktsar", "lat": 30.4762, "lon": 74.5173, "district": "Sri Muktsar Sahib"},
        {"name": "Barnala", "lat": 30.3819, "lon": 75.5469, "district": "Barnala"},
        {"name": "Faridkot", "lat": 30.6769, "lon": 74.7583, "district": "Faridkot"},
        {"name": "Rupnagar / Ropar", "lat": 30.9664, "lon": 76.5331, "district": "Rupnagar"},
        {"name": "Sangrur", "lat": 30.2458, "lon": 75.8422, "district": "Sangrur"}
    ],
    "haryana": [
        {"name": "Gurugram", "lat": 28.4595, "lon": 77.0266, "district": "Gurugram"},
        {"name": "Faridabad", "lat": 28.4089, "lon": 77.3178, "district": "Faridabad"},
        {"name": "Panipat", "lat": 29.3909, "lon": 76.9635, "district": "Panipat"},
        {"name": "Ambala", "lat": 30.3782, "lon": 76.7767, "district": "Ambala"},
        {"name": "Yamunanagar", "lat": 30.1290, "lon": 77.2674, "district": "Yamunanagar"},
        {"name": "Rohtak", "lat": 28.8955, "lon": 76.6066, "district": "Rohtak"},
        {"name": "Hisar", "lat": 29.1492, "lon": 75.7217, "district": "Hisar"},
        {"name": "Karnal", "lat": 29.6857, "lon": 76.9905, "district": "Karnal"},
        {"name": "Sonipat", "lat": 28.9931, "lon": 77.0151, "district": "Sonipat"},
        {"name": "Panchkula", "lat": 30.6942, "lon": 76.8606, "district": "Panchkula"},
        {"name": "Sirsa", "lat": 29.5349, "lon": 75.0298, "district": "Sirsa"},
        {"name": "Bhiwani", "lat": 28.7932, "lon": 76.1390, "district": "Bhiwani"},
        {"name": "Kurukshetra", "lat": 29.9695, "lon": 76.8783, "district": "Kurukshetra"},
        {"name": "Jind", "lat": 29.3159, "lon": 76.3157, "district": "Jind"},
        {"name": "Rewari", "lat": 28.1837, "lon": 76.6186, "district": "Rewari"},
        {"name": "Palwal", "lat": 28.1447, "lon": 77.3260, "district": "Palwal"},
        {"name": "Kaithal", "lat": 29.8015, "lon": 76.3996, "district": "Kaithal"},
        {"name": "Fatehabad", "lat": 29.5153, "lon": 75.4547, "district": "Fatehabad"}
    ],
    "delhi": [
        {"name": "Connaught Place / Central", "lat": 28.6304, "lon": 77.2177, "district": "New Delhi"},
        {"name": "South Delhi / Saket", "lat": 28.5245, "lon": 77.2066, "district": "South Delhi"},
        {"name": "North Delhi / Civil Lines", "lat": 28.6800, "lon": 77.2200, "district": "North Delhi"},
        {"name": "West Delhi / Rajouri", "lat": 28.6465, "lon": 77.1200, "district": "West Delhi"},
        {"name": "East Delhi / Laxmi Nagar", "lat": 28.6310, "lon": 77.2770, "district": "East Delhi"},
        {"name": "Dwarka", "lat": 28.5921, "lon": 77.0460, "district": "South West Delhi"},
        {"name": "Rohini", "lat": 28.7166, "lon": 77.1166, "district": "North West Delhi"},
        {"name": "Shahdara", "lat": 28.6738, "lon": 77.2917, "district": "Shahdara"},
        {"name": "Okhla / Jamia", "lat": 28.5600, "lon": 77.2800, "district": "South East Delhi"},
        {"name": "Najafgarh", "lat": 28.6092, "lon": 76.9798, "district": "South West Delhi"}
    ],
    "up": [
        {"name": "Lucknow", "lat": 26.8467, "lon": 80.9462, "district": "Lucknow"},
        {"name": "Kanpur", "lat": 26.4499, "lon": 80.3319, "district": "Kanpur Nagar"},
        {"name": "Varanasi", "lat": 25.3176, "lon": 82.9739, "district": "Varanasi"},
        {"name": "Agra", "lat": 27.1767, "lon": 78.0081, "district": "Agra"},
        {"name": "Prayagraj", "lat": 25.4358, "lon": 81.8463, "district": "Prayagraj"},
        {"name": "Ghaziabad", "lat": 28.6692, "lon": 77.4538, "district": "Ghaziabad"},
        {"name": "Noida / Greater Noida", "lat": 28.5355, "lon": 77.3910, "district": "Gautam Buddha Nagar"},
        {"name": "Meerut", "lat": 28.9845, "lon": 77.7064, "district": "Meerut"},
        {"name": "Bareilly", "lat": 28.3670, "lon": 79.4304, "district": "Bareilly"},
        {"name": "Aligarh", "lat": 27.8974, "lon": 78.0880, "district": "Aligarh"},
        {"name": "Moradabad", "lat": 28.8350, "lon": 78.7750, "district": "Moradabad"},
        {"name": "Saharanpur", "lat": 29.9671, "lon": 77.5510, "district": "Saharanpur"},
        {"name": "Gorakhpur", "lat": 26.7606, "lon": 83.3732, "district": "Gorakhpur"},
        {"name": "Jhansi", "lat": 25.4484, "lon": 78.5685, "district": "Jhansi"},
        {"name": "Mathura", "lat": 27.4924, "lon": 77.6737, "district": "Mathura"},
        {"name": "Ayodhya", "lat": 26.7922, "lon": 82.1998, "district": "Ayodhya"},
        {"name": "Muzaffarnagar", "lat": 29.4727, "lon": 77.7085, "district": "Muzaffarnagar"},
        {"name": "Firozabad", "lat": 27.1500, "lon": 78.3950, "district": "Firozabad"},
        {"name": "Shahjahanpur", "lat": 27.8804, "lon": 79.9122, "district": "Shahjahanpur"},
        {"name": "Rampur", "lat": 28.8154, "lon": 79.0250, "district": "Rampur"},
        {"name": "Etawah", "lat": 26.7855, "lon": 79.0154, "district": "Etawah"},
        {"name": "Mirzapur", "lat": 25.1460, "lon": 82.5690, "district": "Mirzapur"}
    ],
    "ladakh": [
        {"name": "Leh", "lat": 34.1526, "lon": 77.5771, "district": "Leh"},
        {"name": "Kargil", "lat": 34.5539, "lon": 76.1349, "district": "Kargil"},
        {"name": "Nubra Valley / Diskit", "lat": 34.5684, "lon": 77.5458, "district": "Leh"},
        {"name": "Pangong Tso / Spangmik", "lat": 33.9167, "lon": 78.4333, "district": "Leh"},
        {"name": "Dras", "lat": 34.4294, "lon": 75.7600, "district": "Kargil"},
        {"name": "Zanskar / Padum", "lat": 33.4667, "lon": 76.8833, "district": "Kargil"},
        {"name": "Khardung La pass", "lat": 34.2787, "lon": 77.6047, "district": "Leh"},
        {"name": "Chang La pass", "lat": 34.0538, "lon": 77.9304, "district": "Leh"},
        {"name": "Hanle", "lat": 32.7667, "lon": 78.9667, "district": "Leh"},
        {"name": "Nyoma", "lat": 33.1972, "lon": 78.6500, "district": "Leh"},
        {"name": "Turtuk", "lat": 34.8464, "lon": 76.8294, "district": "Leh"},
        {"name": "Upshi", "lat": 33.8333, "lon": 77.8167, "district": "Leh"},
        {"name": "Khaltsi", "lat": 34.3167, "lon": 76.8833, "district": "Leh"}
    ],
    "chandigarh": [
        {"name": "Sector 17 / City Centre", "lat": 30.7398, "lon": 76.7827, "district": "Chandigarh"},
        {"name": "Sukhna Lake", "lat": 30.7421, "lon": 76.8188, "district": "Chandigarh"},
        {"name": "Sector 35 / South", "lat": 30.7230, "lon": 76.7640, "district": "Chandigarh"},
        {"name": "Sector 22 / Market", "lat": 30.7320, "lon": 76.7730, "district": "Chandigarh"},
        {"name": "Manimajra / IT Park", "lat": 30.7225, "lon": 76.8447, "district": "Chandigarh"},
        {"name": "Sector 43 / ISBT", "lat": 30.7180, "lon": 76.7460, "district": "Chandigarh"},
        {"name": "PGI / Sector 12", "lat": 30.7630, "lon": 76.7750, "district": "Chandigarh"}
    ]
}

def get_compass_direction(lat1, lon1, lat2, lon2):
    """Calculate compass direction from point 1 (town) to point 2 (grid dot)."""
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    angle = (math.degrees(math.atan2(dlon, dlat)) + 360) % 360
    directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW", "N"]
    idx = round(angle / 45)
    return directions[idx]

def get_nearest_area_info(lat: float, lon: float, region: str = None) -> dict:
    """
    Find the closest major town/district to a given coordinate.
    Returns:
        {
            "area": "Manali Sector",
            "sub_area": "4.2 km NE • Kullu District",
            "nearest_town": "Manali",
            "distance_km": 4.2
        }
    """
    candidates = []
    if region and region in TOWNS_BY_REGION:
        candidates = TOWNS_BY_REGION[region]
    else:
        for t_list in TOWNS_BY_REGION.values():
            candidates.extend(t_list)

    best_dist = float("inf")
    best_town = None

    cos_lat = math.cos(math.radians(lat))
    for town in candidates:
        dy = (town["lat"] - lat) * 111.0
        dx = (town["lon"] - lon) * 111.0 * cos_lat
        dist = math.sqrt(dx * dx + dy * dy)
        if dist < best_dist:
            best_dist = dist
            best_town = town

    if not best_town:
        return {
            "area": f"{round(lat, 2)}°N, {round(lon, 2)}°E",
            "sub_area": "Survey Grid Cell",
            "nearest_town": "Unknown",
            "distance_km": 0.0
        }

    dist_km = round(best_dist, 1)
    direction = get_compass_direction(best_town["lat"], best_town["lon"], lat, lon)

    if dist_km < 6.0:
        area_name = f"{best_town['name']} Central / Valley"
        sub_desc = f"~{dist_km} km from town center • {best_town['district']} Dist."
    elif dist_km < 18.0:
        area_name = f"{best_town['name']} Sector ({direction})"
        sub_desc = f"{dist_km} km {direction} of {best_town['name']} • {best_town['district']} Dist."
    else:
        area_name = f"Outer {best_town['name']} Zone"
        sub_desc = f"{dist_km} km {direction} of {best_town['name']} • {best_town['district']} Dist."

    return {
        "area": area_name,
        "sub_area": sub_desc,
        "nearest_town": best_town["name"],
        "district": best_town["district"],
        "distance_km": dist_km
    }
