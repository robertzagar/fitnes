window.DEFAULT_FITNES = {
  "gear": {
    "standard_bb": {
      "label": "Standardna oprema (Barbell / Dumbbell)",
      "bars": [
        {
          "id": "std_db",
          "name": "Ročka (Dumbbell)",
          "weight": 2.0,
          "qty": 2
        },
        {
          "id": "std_bb",
          "name": "Dolga palica (Barbell)",
          "weight": 10.0,
          "qty": 1
        }
      ],
      "plates": [
        {
          "weight": 10.0,
          "qty": 2
        },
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
          "qty": 4
        }
      ],
      "microBags": [
        {
          "name": "Micro uteži",
          "weight": 0.25,
          "qty": 2
        }
      ]
    }
  },
  "days": {
    "PUSH": {
      "cardio": {
        "name": "10 min kolo (intervala ob 3. in 7. min)",
        "minutes": 10,
        "spikes": [
          3,
          7
        ]
      },
      "exercises": [
        {
          "id": "p1",
          "name": "Bench Press (Dumbbell / Barbell)",
          "sets": 3,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            8,
            8,
            8
          ],
          "gearKey": "std_db",
          "count": 2,
          "weightKg": 10.0,
          "microBag": false,
          "note": "Začetna teža",
          "restSec": 180
        },
        {
          "id": "p2",
          "name": "Overhead Shoulder Press",
          "sets": 3,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            8,
            8,
            8
          ],
          "gearKey": "std_bb",
          "count": 1,
          "weightKg": 15.0,
          "microBag": false,
          "note": "Začetna teža",
          "restSec": 180
        },
        {
          "id": "p3",
          "name": "Dumbbell Lateral Raises",
          "sets": 3,
          "minReps": 10,
          "maxReps": 15,
          "prevReps": [
            10,
            10,
            10
          ],
          "gearKey": "std_db",
          "count": 2,
          "weightKg": 4.0,
          "microBag": false,
          "note": "Kontroliran dvig",
          "restSec": 120
        },
        {
          "id": "p4",
          "name": "Triceps Extensions / Skull Crushers",
          "sets": 3,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            8,
            8,
            8
          ],
          "gearKey": "std_db",
          "count": 2,
          "weightKg": 5.0,
          "microBag": false,
          "note": "Začetna teža",
          "restSec": 120
        }
      ]
    },
    "PULL": {
      "cardio": {
        "name": "10 min kolo (intervala ob 3. in 7. min)",
        "minutes": 10,
        "spikes": [
          3,
          7
        ]
      },
      "exercises": [
        {
          "id": "u1",
          "name": "Bent-Over Barbell Rows",
          "sets": 3,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            8,
            8,
            8
          ],
          "gearKey": "std_bb",
          "count": 1,
          "weightKg": 20.0,
          "microBag": false,
          "note": "Raven hrbet",
          "restSec": 180
        },
        {
          "id": "u2",
          "name": "Single-Arm Dumbbell Rows",
          "sets": 3,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            8,
            8,
            8
          ],
          "gearKey": "std_db",
          "count": 1,
          "weightKg": 10.0,
          "microBag": false,
          "note": "Na klopi",
          "restSec": 120
        },
        {
          "id": "u3",
          "name": "Dumbbell Bicep Curls",
          "sets": 3,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            8,
            8,
            8
          ],
          "gearKey": "std_db",
          "count": 2,
          "weightKg": 6.0,
          "microBag": false,
          "note": "Začetna teža",
          "restSec": 120
        }
      ]
    },
    "LEGS": {
      "cardio": {
        "name": "10 min kolo (intervala ob 3. in 7. min)",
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
          "maxReps": 10,
          "prevReps": [
            6,
            6,
            6
          ],
          "gearKey": "std_bb",
          "count": 1,
          "weightKg": 25.0,
          "microBag": false,
          "note": "Počasen spust",
          "restSec": 180
        },
        {
          "id": "l2",
          "name": "Goblet Squats / Step-Ups",
          "sets": 3,
          "minReps": 8,
          "maxReps": 12,
          "prevReps": [
            8,
            8,
            8
          ],
          "gearKey": "std_db",
          "count": 1,
          "weightKg": 10.0,
          "microBag": false,
          "note": "Začetna teža",
          "restSec": 180
        },
        {
          "id": "l3",
          "name": "Plank / Hanging Leg Raises",
          "sets": 3,
          "minReps": 8,
          "maxReps": 15,
          "prevReps": [
            8,
            8,
            8
          ],
          "gearKey": "bw",
          "count": 1,
          "weightKg": 0,
          "microBag": false,
          "note": "Lastna teža",
          "restSec": 90
        }
      ]
    }
  }
};
