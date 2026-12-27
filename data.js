window.DEFAULT_FITNES = {
  "gear": {
    "50mm": {
      "label": "50mm gear",
      "bars": [
        {
          "id": "bar50",
          "name": "50mm palica",
          "weight": 4.0,
          "qty": 2
        }
      ],
      "plates": [
        {
          "weight": 5.0,
          "qty": 4
        },
        {
          "weight": 2.5,
          "qty": 4
        },
        {
          "weight": 1.25,
          "qty": 4
        },
        {
          "weight": 0.5,
          "qty": 8
        }
      ]
    },
    "beton": {
      "label": "Beton gear",
      "bars": [
        {
          "id": "beton_db",
          "name": "Beton ročka (dumbbell)",
          "weight": 0.5,
          "qty": 4
        },
        {
          "id": "beton_bb",
          "name": "Beton dolga palica (barbell)",
          "weight": 2.5,
          "qty": 1
        }
      ],
      "plates": [
        {
          "weight": 15.0,
          "qty": 2
        },
        {
          "weight": 7.5,
          "qty": 2
        },
        {
          "weight": 5.0,
          "qty": 4
        },
        {
          "weight": 2.5,
          "qty": 14
        },
        {
          "weight": 1.25,
          "qty": 10
        },
        {
          "weight": 1.0,
          "qty": 4
        }
      ],
      "microBags": [
        {
          "name": "Vrečki vijakov (2×180g na ročko)",
          "weight": 0.36,
          "qty": 4
        }
      ]
    }
  },
  "days": {
    "PUSH": {
      "cardio": {
        "name": "10 min bike (spikes at 3 & 7 min)",
        "minutes": 10,
        "spikes": [
          3,
          7
        ]
      },
      "exercises": [
        {
          "id": "p1",
          "name": "Incline (36° mid markers) Dumbbell Bench Press",
          "sets": 5,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            12,
            12,
            12,
            12,
            12
          ],
          "gearKey": "50mm",
          "count": 2,
          "weightKg": 21.0,
          "microBag": false,
          "note": "Added 24.11.26",
          "restSec": 180
        },
        {
          "id": "p2",
          "name": "Standing Barbell Overhead Press",
          "sets": 2,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            12,
            12
          ],
          "gearKey": "beton_bb",
          "count": 1,
          "weightKg": 37.5,
          "microBag": false,
          "note": "Added 16.11.26",
          "restSec": 180
        },
        {
          "id": "p3",
          "name": "Bench (90°) Dumbbell Lateral Raises",
          "sets": 3,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            11,
            11,
            11
          ],
          "gearKey": "beton_db",
          "count": 2,
          "weightKg": 8.0,
          "microBag": false,
          "note": "No increase till proper 8kg",
          "restSec": 180
        },
        {
          "id": "p4",
          "name": "Skull Crushers (two dumbbells) on bench (0°)",
          "sets": 3,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            11,
            11,
            11
          ],
          "gearKey": "beton_db",
          "count": 2,
          "weightKg": 8.0,
          "microBag": false,
          "note": "Matching laterals (mixed)",
          "restSec": 0
        }
      ]
    },
    "PULL": {
      "cardio": {
        "name": "10 min bike (spikes at 3 & 7 min)",
        "minutes": 10,
        "spikes": [
          3,
          7
        ]
      },
      "exercises": [
        {
          "id": "u1",
          "name": "Bench Supported Chest Barbell Bent Over Rows (36°)",
          "sets": 3,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            8,
            8,
            8
          ],
          "gearKey": "beton_bb",
          "count": 1,
          "weightKg": 74.5,
          "microBag": false,
          "note": "Increased by 2 kg on 19.12.26",
          "restSec": 180
        },
        {
          "id": "u2",
          "name": "Single-Arm Dumbbell Rows On Bench",
          "sets": 3,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            8,
            8,
            8
          ],
          "gearKey": "50mm",
          "count": 1,
          "weightKg": 31.3,
          "microBag": false,
          "note": "Increased by 2 kg on 23.12.26",
          "restSec": 180
        },
        {
          "id": "u3",
          "name": "Dumbbell Curls",
          "sets": 3,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            9,
            9,
            9
          ],
          "gearKey": "beton_db",
          "count": 2,
          "weightKg": 13.36,
          "microBag": true,
          "note": "24.12.26 Micro bag (2×180g) stepping stone -> next 15.5kg",
          "restSec": 180
        },
        {
          "id": "u4",
          "name": "Hammer Curls",
          "sets": 3,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            9,
            9,
            9
          ],
          "gearKey": "beton_db",
          "count": 2,
          "weightKg": 13.36,
          "microBag": true,
          "note": "24.12.26 Micro bag (2×180g) stepping stone -> next 15.5kg",
          "restSec": 180
        }
      ]
    },
    "LEGS": {
      "cardio": {
        "name": "10 min bike (spikes at 3 & 7 min)",
        "minutes": 10,
        "spikes": [
          3,
          7
        ]
      },
      "exercises": [
        {
          "id": "l1",
          "name": "Romanian Deadlift",
          "sets": 3,
          "minReps": 6,
          "maxReps": 8,
          "prevReps": [
            8,
            8,
            8
          ],
          "gearKey": "beton_bb",
          "count": 1,
          "weightKg": 74.5,
          "microBag": false,
          "note": "Matching rows",
          "restSec": 180
        },
        {
          "id": "l2",
          "name": "Dumbbell Step-Ups onto Bench",
          "sets": 3,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            10,
            10,
            10
          ],
          "gearKey": "beton_db",
          "count": 2,
          "weightKg": 13.36,
          "microBag": true,
          "note": "24.12.26 Micro bag add",
          "restSec": 180
        },
        {
          "id": "l3",
          "name": "Situps on bench (flat) dumbbell",
          "sets": 3,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            12,
            12,
            12
          ],
          "gearKey": "beton_db",
          "count": 2,
          "weightKg": 13.36,
          "microBag": true,
          "note": "24.12.26 Micro bag add",
          "restSec": 180
        },
        {
          "id": "l4",
          "name": "Hanging Leg Raise",
          "sets": 3,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            12,
            12,
            12
          ],
          "gearKey": "bw",
          "count": 1,
          "weightKg": 0,
          "microBag": false,
          "note": "Knee raises for now, 1 sec pause",
          "restSec": 120
        }
      ]
    }
  }
};
