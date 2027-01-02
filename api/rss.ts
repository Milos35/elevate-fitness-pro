import type { VercelRequest, VercelResponse } from "@vercel/node";

const SITE = "https://busystrong90.com";
type Post = { slug: string; title: string; excerpt: string; publishedAt: string; enabled?: boolean };
// Snapshot of the existing built-in articles; new CMS publications are fetched on every cache refresh.
const builtinPosts: Post[] = [
  {
    "slug": "tips-for-muscle-growth",
    "title": "4 Hacks for Massive Muscle Growth",
    "excerpt": "Protein at every meal, eat more, compound lifts, and train heavy — four proven hacks for building serious muscle mass without the Instagram hype.",
    "publishedAt": "2026-06-10"
  },
  {
    "slug": "five-foods-for-bodybuilding",
    "title": "Eat to Grow – 5 Foods Perfect for Bodybuilders",
    "excerpt": "Muscle is built in the kitchen. Five bodybuilding staples — eggs, salmon, oats, beef, and chicken — and why each earns a place on your plate.",
    "publishedAt": "2026-06-12"
  },
  {
    "slug": "four-mistakes-training-arms",
    "title": "4 Mistakes When Training Arms",
    "excerpt": "From leaning back on curls to skipping triceps — four common arm training mistakes that stop your biceps and triceps from growing.",
    "publishedAt": "2026-06-14"
  },
  {
    "slug": "health-fitness-supplements",
    "title": "4 Supplements for the Ultimate Health and Fitness Stack",
    "excerpt": "Omega-3, creatine, multivitamins, and protein — four supplements to build the ultimate health and fitness stack alongside diet and exercise.",
    "publishedAt": "2026-06-16"
  },
  {
    "slug": "no-time-too-tired-workout-busy-men",
    "title": "No Time to Work Out? Too Tired? Here's What Actually Works for Busy Men",
    "excerpt": "No time and too tired to exercise? Why busy men 35+ fail at fitness — and how 30-minute, 3×/week home workouts restore energy without adding hours to your schedule.",
    "publishedAt": "2026-05-20"
  },
  {
    "slug": "fallen-off-wagon-fitness-consistency-busy-men",
    "title": "Fallen Off the Wagon? How Busy Men Build Fitness Consistency Without Motivation",
    "excerpt": "Off and on with fitness? Why busy men quit, how to stop the rinse-and-repeat cycle, and build workout habits that stick — without relying on motivation.",
    "publishedAt": "2026-05-22"
  },
  {
    "slug": "dad-bod-out-of-shape-after-kids-fitness",
    "title": "Dad Bod and Out of Shape After Kids? How to Get Strong Again Without Starting Over",
    "excerpt": "Out of shape after kids? A practical guide for men 35+ to rebuild strength, lose weight, and get back the body — and energy — you had before life got busy.",
    "publishedAt": "2026-05-25"
  }
];

// Articles published from the repo (autoPublished in src/data/blog). Always in the feed, even when the CMS has its own list.
// Newest first; add each new auto-published article here too.
const autoPosts: Post[] = [
  {
    slug: "gross-motor-skills-activities-for-kids",
    title: "Gross Motor Skills Activities for Kids: A Coach Dad's Guide for Ages 4 to 7",
    excerpt: "Running, jumping, balancing, throwing and catching are the building blocks of every sport your child will ever play. A coach and dad of two shares simple gross motor skills activities for kids aged 4 to 7, a 15-minute play session you can do at home in Dubai or anywhere, and how to join in yourself.",
    publishedAt: "2027-01-02",
  },
  {
    slug: "do-fat-burners-work",
    title: "Do Fat Burners Work? A Coach's Honest Answer (and 5 Supplements Worth Your Money)",
    excerpt: "Do fat burners work? A coach with 15 years of experience explains what is really inside most fat burners, the safety risks nobody puts on the tub, the 5 supplements that actually have evidence, and what really burns fat for busy people.",
    publishedAt: "2027-01-01",
  },
  {
    slug: "posture-exercises-for-desk-workers",
    title: "Posture Exercises for Desk Workers: 5 Desk Moves and a 22-Minute Strength Plan",
    excerpt: "Posture exercises for desk workers that take minutes a day: 5 desk moves for your neck, shoulders, back and hips, plus the 22-minute strength routine that makes good posture stick. From a Dubai coach with 15 years of experience with busy professionals.",
    publishedAt: "2026-12-31",
  },
  {
    slug: "high-protein-lunch-ideas-for-work",
    title: "High Protein Lunch Ideas for Work: 15 Easy Lunches for Busy People (No Calorie Counting)",
    excerpt: "High protein lunch ideas for work that busy people can actually pack: a simple hand-portion rule, 15 easy meal prep, no-cook and office lunches, and smart delivery and business lunch tips from a Dubai coach with 15 years of experience.",
    publishedAt: "2026-12-30",
  },
  {
    slug: "muscle-loss-after-40",
    title: "Muscle Loss After 40: How to Stop It (and Build Muscle Back) With 3 Short Workouts a Week",
    excerpt: "Muscle loss after 40 happens quietly, but it is mostly habits, not fate. A coach with 15 years of experience explains why muscle fades, the early signs to watch for, and the 4 habits that stop the slide and build muscle back with 3 short workouts a week.",
    publishedAt: "2026-12-29",
  },
  {
    slug: "how-many-days-a-week-should-i-work-out",
    title: "How Many Days a Week Should I Work Out? A Coach's Honest Answer for Busy People",
    excerpt: "How many days a week should you work out if you have a job, a family and very little time? A coach with 15 years of experience explains what the guidelines say, why 3 strength days is the sweet spot for most busy people, and sample weekly schedules you can start in January.",
    publishedAt: "2026-12-29",
  },
  {
    slug: "personal-trainer-at-home-dubai",
    title: "Personal Trainer at Home in Dubai: What to Expect and How to Choose the Right One",
    excerpt: "Thinking about a personal trainer at home in Dubai? A coach with 15 years of experience in the UAE explains how in-home sessions work, what space and equipment you really need, how to compare home, gym and online coaching, and the questions to ask before you pay for a package.",
    publishedAt: "2026-12-28",
  },
  {
    slug: "how-long-to-see-results-from-working-out",
    title: "How Long Does It Take to See Results From Working Out? A Coach's Honest Timeline",
    excerpt: "How long does it take to see results from working out when you're over 35, busy and short on time? A coach with 15 years of experience gives an honest week-by-week timeline for strength, energy, fat loss and muscle, plus the habits that speed it up.",
    publishedAt: "2026-12-27",
  },
  {
    slug: "how-much-exercise-do-teenagers-need",
    title: "How Much Exercise Do Teenagers Need? A Coach Dad's Guide for Ages 13 to 17",
    excerpt: "How much exercise do teenagers need each day, and what actually counts? A coach and dad of two explains the 60-minute guideline in plain words, a realistic weekly plan for busy teens in Dubai and beyond, and a 20-minute home workout you can do together.",
    publishedAt: "2026-12-26",
  },
  {
    slug: "push-ups-for-men-over-40",
    title: "Push-Ups for Men Over 40: How Many You Should Do and How to Get Better",
    excerpt: "How many push-ups should a man over 40 be able to do? A coach with 15 years of experience explains what a good number looks like, how to test yourself, perfect form, and a simple 3-day push-up progression you can do at home.",
    publishedAt: "2026-12-25",
  },
  {
    slug: "core-workout-for-men-over-40",
    title: "Core Workout for Men Over 40: 6 Moves That Beat Crunches",
    excerpt: "Still doing 100 crunches a night? A coach with 15 years of experience shares a core workout for men over 40: 6 simple moves you can do at home in about 10 minutes, how often to train your core, and the mistakes that waste your time.",
    publishedAt: "2026-12-24",
  },
  {
    slug: "ramadan-workout-plan",
    title: "Ramadan Workout Plan: How to Keep Your Strength While Fasting in Dubai",
    excerpt: "Fasting this Ramadan and worried you'll lose your progress? A Dubai coach shares a simple Ramadan workout plan: the best time to train, a 22-minute session for 3 days a week, and what to eat at iftar and suhoor.",
    publishedAt: "2026-12-23",
  },
  {
    slug: "high-protein-snacks-for-weight-loss",
    title: "High Protein Snacks for Weight Loss: 15 Easy Ideas for Busy Parents",
    excerpt: "Hungry at 4pm and raiding the kids' snack drawer? A coach and dad of two shares 15 high protein snacks for weight loss that take under 5 minutes, a simple snack rule, and how to snack without counting calories.",
    publishedAt: "2026-12-22",
  },
  {
    slug: "workout-for-busy-moms",
    title: "Workout for Busy Moms: A 22-Minute Home Plan That Fits Real Life",
    excerpt: "No time, no gym, no energy? A coach and dad of two shares a workout for busy moms that fits real life: a 22-minute home strength circuit, a simple weekly schedule, and how to find the time when everyone needs you.",
    publishedAt: "2026-12-21",
  },
  {
    slug: "progressive-overload-for-beginners",
    title: "Progressive Overload for Beginners: How to Keep Getting Stronger With 3 Workouts a Week",
    excerpt: "Same dumbbells, same 3 sets of 10, same body? A coach with 15 years of experience explains progressive overload for beginners: the 4 simple ways to do it, double progression, and an 8-week plan for 3 short workouts a week.",
    publishedAt: "2026-12-20",
  },
  {
    slug: "how-to-get-kids-to-exercise",
    title: "How to Get Kids to Exercise: A Coach Dad's Guide for Ages 8 to 12",
    excerpt: "Your 10 year old would rather sit with a screen than move? A coach and dad of two shares how to get kids to exercise without nagging: what works at 8 to 12, a simple weekly plan, and how to get them moving in Dubai and anywhere else.",
    publishedAt: "2026-12-19",
  },
  {
    slug: "is-online-personal-training-worth-it",
    title: "Is Online Personal Training Worth It? An Honest Answer for Busy Parents Over 35",
    excerpt: "Is online personal training worth it, or just a PDF and a group chat? A coach with 15 years of experience explains who gets results online, who doesn't, and the 7 things to check before you pay any online coach.",
    publishedAt: "2026-12-18",
  },
  {
    slug: "always-tired-after-40",
    title: "Always Tired After 40? A Coach's Simple Plan to Get Your Energy Back",
    excerpt: "Always tired after 40, even when you sleep? A coach and dad of two explains the real energy drains for busy parents, and a simple plan with 22-minute workouts, protein, sleep and caffeine timing to feel like yourself again.",
    publishedAt: "2026-12-16",
  },
  {
    slug: "high-protein-dinner-ideas",
    title: "High Protein Dinner Ideas for Busy Families: 10 Easy Meals Everyone Will Eat",
    excerpt: "One dinner for the whole family, with enough protein for you. A coach and dad of two shares 10 high protein dinner ideas in about 30 minutes, vegetarian options, a simple plate rule with no calorie counting and the dinner mistakes busy parents make.",
    publishedAt: "2026-12-15",
  },
  {
    slug: "how-to-lose-weight-after-50",
    title: "How to Lose Weight After 50: A Coach's Simple Plan That Protects Your Muscle",
    excerpt: "How to lose weight after 50 without crash diets or endless cardio: why it feels harder, the 3 short strength workouts a week that matter most, protein in every meal, and a real client who went from 110 kg to 78 kg at almost 50.",
    publishedAt: "2026-12-14",
  },
  {
    slug: "new-year-fitness-plan",
    title: "New Year Fitness Plan for Busy Parents: How to Start Strong and Still Be Training in March",
    excerpt: "Most New Year fitness plans are over by February. A coach with 15 years of experience and a dad of two shares a realistic 4-week plan for busy parents: 3 short workouts a week, simple food rules and how to survive the weeks that go wrong.",
    publishedAt: "2026-12-13",
  },
  {
    slug: "full-body-dumbbell-workout-at-home",
    title: "Full Body Dumbbell Workout at Home: A 22-Minute Plan for Busy Parents Over 35",
    excerpt: "A full body dumbbell workout at home you can finish in about 22 minutes: two workouts, sets and reps, which dumbbells to buy, and how to keep progressing with just one pair of weights.",
    publishedAt: "2026-12-13",
  },
  {
    slug: "best-sports-for-kids",
    title: "Best Sports for Kids Ages 4 to 7: A Coach Dad's Guide to Choosing a First Sport",
    excerpt: "The best sports for kids aged 4 to 7 build balance, coordination and confidence, not trophies. A coach and dad of two explains what to look for, which sports fit this age, and how to keep young kids moving in Dubai and anywhere else.",
    publishedAt: "2026-12-12",
  },
  {
    slug: "leg-workout-for-men-over-40",
    title: "Leg Workout for Men Over 40: Strong Legs Without Wrecked Knees",
    excerpt: "A simple leg workout for men over 40: a 3-minute warm-up, the 5 best knee-friendly exercises, sets and reps that fit a 22-minute session, and the form rules I give busy clients.",
    publishedAt: "2026-12-11",
  },
  {
    slug: "bodybuilding-tips-for-busy-dads",
    title: "What Bodybuilding Taught Me That Busy Dads Can Actually Use",
    excerpt: "A former Serbian bodybuilding champion and 3rd place at Mr. Universe shares 7 lessons from the stage that work for busy dads over 35: progressive overload, simple food rules, recovery and consistency, without living in the gym.",
    publishedAt: "2026-12-10",
  },
  {
    slug: "high-protein-breakfast-ideas",
    title: "High Protein Breakfast Ideas for Busy Parents: 10 Options in 5 Minutes",
    excerpt: "Coffee in the car is not breakfast. A coach and dad of two shares 10 high protein breakfast ideas that take 5 minutes or less, how much protein breakfast should have, options without eggs and on the go, and the mistakes busy parents make.",
    publishedAt: "2026-12-07",
  },
  {
    slug: "personal-trainer-over-40-dubai",
    title: "Personal Trainer Over 40 in Dubai: What Good Coaching Looks Like After 40",
    excerpt: "Looking for a personal trainer over 40 in Dubai? A coach with 15 years of experience explains what good coaching after 40 looks like, a simple weekly structure, the local reality of training in Dubai and the questions to ask before you start.",
    publishedAt: "2026-12-06",
  },
  {
    slug: "strength-training-for-teenagers",
    title: "Strength Training for Teenagers: A Coach Dad's Safe Starter Plan for Ages 13 to 17",
    excerpt: "Your teen wants to go to the gym, or barely moves all week? A coach and dad of two explains strength training for teenagers aged 13 to 17: safety rules, a simple 3-day plan, what to check at a Dubai gym and how to train together.",
    publishedAt: "2026-12-05",
  },
  {
    slug: "how-to-start-working-out-at-40",
    title: "How to Start Working Out at 40: A Beginner Plan for Busy Parents",
    excerpt: "Never trained, or stopped ten years ago? A coach with 15 years of experience explains how to start working out at 40: 5 simple rules, a 4-week beginner plan of about 22 minutes, what to eat and the mistakes that make beginners quit.",
    publishedAt: "2026-12-04",
  },
  {
    slug: "coffee-before-workout",
    title: "Coffee Before Workout: Does It Help, and How Much Is Enough?",
    excerpt: "Is coffee before a workout a good idea? A coach with 15 years of experience explains when to drink it, how much is enough, coffee vs pre-workout, and why caffeine timing matters for your sleep.",
    publishedAt: "2026-12-03",
  },
  {
    slug: "how-to-avoid-holiday-weight-gain",
    title: "How to Avoid Holiday Weight Gain: A Simple Plan for Busy Parents",
    excerpt: "Parties, school holidays, flights home and New Year's Eve. A Dubai coach and dad of two shares how to avoid holiday weight gain with 7 simple rules, a 22-minute workout you can do anywhere and a realistic goal for December.",
    publishedAt: "2026-12-02",
  },
  {
    slug: "perimenopause-weight-gain",
    title: "Perimenopause Weight Gain: What Actually Helps Busy Women Over 40",
    excerpt: "Eating the same but the scale keeps going up? A coach with 15 years of experience explains perimenopause weight gain in plain words and the 5 simple habits that help busy women over 40: strength training, protein, walking, sleep and less stress.",
    publishedAt: "2026-12-01",
  },
  {
    slug: "chest-workout-for-men-over-40",
    title: "Chest Workout for Men Over 40: Build a Strong Chest Without Shoulder Pain",
    excerpt: "Bench press leaving your shoulders sore? A coach with 15 years of experience shares a chest workout for men over 40: a 2-minute warm-up, the 5 best exercises, sets and reps, a home version with dumbbells and safer bench press rules.",
    publishedAt: "2026-11-30",
  },
  {
    slug: "outdoor-workout-dubai",
    title: "Outdoor Workout in Dubai: A 22-Minute Winter Plan for Busy Parents",
    excerpt: "Winter is here and the parks and beach tracks are full again. A Dubai coach and dad of two shares a 22-minute outdoor workout for the park or beach, the best times to train outside and a simple weekly plan for busy parents.",
    publishedAt: "2026-11-29",
  },
  {
    slug: "posture-exercises-for-kids",
    title: "Posture Exercises for Kids: A Coach Dad's 10-Minute Plan for Ages 8 to 12",
    excerpt: "Kids aged 8 to 12 sit at school, in the car, for homework and with screens. A coach and dad of two shares a 10-minute posture routine for kids at home, good sitting habits and sports that help, with no equipment.",
    publishedAt: "2026-11-28",
  },
  {
    slug: "does-stress-cause-weight-gain",
    title: "Does Stress Cause Weight Gain? What Busy Parents Over 35 Can Do",
    excerpt: "Eating the same but gaining weight in a stressful season? A coach with 15 years of experience explains how stress and weight gain are connected, what \"cortisol belly\" really means, and a simple 5-step plan for busy parents over 35.",
    publishedAt: "2026-11-27",
  },
  {
    slug: "back-workout-for-men-over-40",
    title: "Back Workout for Men Over 40: A 22-Minute Plan for a Strong Back",
    excerpt: "Sitting at a desk all day and feeling it in your upper back? A coach with 15 years of experience shares a simple back workout for men over 40: five exercises, sets and reps, a home version with dumbbells or bands, and the mistakes to avoid.",
    publishedAt: "2026-11-26",
  },
  {
    slug: "plate-method-for-weight-loss",
    title: "The Plate Method for Weight Loss: One Family Dinner, Two Plates",
    excerpt: "Cooking one dinner for the whole family but trying to lose fat yourself? A coach and dad of two explains the plate method for weight loss: how to build your plate from the same pot as the kids, with real meal examples and no apps.",
    publishedAt: "2026-11-25",
  },
  {
    slug: "weight-loss-without-tracking",
    title: "Weight Loss Without Tracking: My 4-Week Method, One Habit at a Time",
    excerpt: "Tired of calorie apps? A coach with 15 years of experience shares his 4-week method for weight loss without tracking: one new habit per week, how to check progress without an app, and what to change when the scale stops moving.",
    publishedAt: "2026-11-24",
  },
  {
    slug: "omega-3-after-40",
    title: "Omega-3 After 40: Do You Really Need Fish Oil?",
    excerpt: "Should you take omega-3 after 40, or is fish oil just another supplement you don't need? A coach with 15 years of experience explains when food is enough, when a supplement makes sense, how to choose one and the mistakes busy people make.",
    publishedAt: "2026-11-23",
  },
  {
    slug: "home-workout-for-dads",
    title: "Home Workout for Dads Over 35: A 22-Minute No-Equipment Plan",
    excerpt: "No gym, no equipment, no free hours? A coach and dad of two shares the 22-minute home workout for dads over 35: warm-up, two blocks, how to make bodyweight exercises harder and how to fit it around kids and work.",
    publishedAt: "2026-11-22",
  },
  {
    slug: "exercise-for-kids-at-home",
    title: "Exercise for Kids at Home: A Coach Dad's Guide for Ages 4 to 7",
    excerpt: "Kids in Dubai sit in the car, at school and in front of screens. A coach and dad of two shares how much exercise young kids need and a simple 10-minute exercise routine for kids at home, ages 4 to 7, with no equipment.",
    publishedAt: "2026-11-21",
  },
  {
    "slug": "does-sleep-affect-weight-loss",
    "title": "Does Sleep Affect Weight Loss? What Busy Parents Over 35 Need to Know",
    "excerpt": "Training, eating protein and the scale still won't move? A coach and dad of two explains how sleep affects weight loss after 35, how many hours to aim for and a realistic sleep routine for busy parents.",
    "publishedAt": "2026-11-20"
  },
  {
    "slug": "how-to-eat-healthy-when-eating-out",
    "title": "How to Eat Healthy When Eating Out for Work: A Coach's Guide to Business Lunches and Dinners",
    "excerpt": "Client lunches, team dinners and hotel breakfasts undoing your progress? A coach with 15 years in Dubai shares the plate rule, what to order at common restaurants and simple business lunch habits that don't look awkward.",
    "publishedAt": "2026-11-19"
  },
  {
    "slug": "shoulder-workout-for-men-over-40",
    "title": "Shoulder Workout for Men Over 40: Build Strong Shoulders Without the Pain",
    "excerpt": "Want broad, strong shoulders after 40 without a sore, clicking joint? A coach and former Mr. Universe finalist shares the 2-minute warm-up, the 5 best exercises, sets and reps, and the form rules he gives busy clients.",
    "publishedAt": "2026-11-18"
  },
  {
    "slug": "morning-vs-evening-workout",
    "title": "Morning vs Evening Workout: Which Is Better for Busy Professionals?",
    "excerpt": "Morning or evening: when should a busy professional train? A coach with 15 years of experience explains the pros and cons of each, what it means for fat loss, muscle and sleep, and how to pick the time you can actually keep.",
    "publishedAt": "2026-11-17"
  },
  {
    "slug": "weight-loss-program-dubai",
    "title": "How to Choose a Weight Loss Program in Dubai: A Coach's Checklist for Busy Professionals",
    "excerpt": "Bootcamps, challenges, meal plans, apps, trainers: which weight loss program in Dubai actually fits a busy life? A coach with 15 years in the UAE shares his checklist, the red flags and the questions to ask before you pay.",
    "publishedAt": "2026-11-16"
  },
  {
    "slug": "how-to-work-out-with-kids-and-full-time-job",
    "title": "How to Work Out With Kids and a Full-Time Job: A Realistic Plan for Busy Parents",
    "excerpt": "Full-time job, kids, no energy left at 9 pm? A coach and dad of two explains how to work out with kids and a full-time job using 3 short sessions a week, a simple schedule and a plan for the weeks that fall apart.",
    "publishedAt": "2026-11-15"
  },
  {
    "slug": "protein-powder-for-weight-loss-after-40",
    "title": "Protein Powder for Weight Loss After 40: Do You Really Need It?",
    "excerpt": "Is protein powder for weight loss worth it after 40, or just expensive marketing? A coach with 15 years of experience explains when a shake helps busy parents, when it doesn't, and how to choose and use one.",
    "publishedAt": "2026-11-14"
  },
  {
    "slug": "why-is-it-harder-to-lose-weight-after-35",
    "title": "Why Is It Harder to Lose Weight After 35? (And How to Fix It)",
    "excerpt": "Doing the same things that worked at 25 but the scale won't move? A coach with 15 years of experience explains the real reasons weight loss gets harder after 35, and the simple fixes that work for busy parents.",
    "publishedAt": "2026-11-13"
  },
  {
    "slug": "strength-training-vs-cardio-for-fat-loss",
    "title": "Strength Training vs Cardio for Fat Loss After 35: What Busy Parents Should Do",
    "excerpt": "Weights or cardio to lose fat after 35? A coach with 15 years of experience explains what each one really does, why strength training should come first for busy parents, and how much cardio you actually need.",
    "publishedAt": "2026-11-12"
  },
  {
    "slug": "fitness-for-expats-in-dubai",
    "title": "Fitness for Expats in Dubai: How to Get in Shape With a Busy Schedule",
    "excerpt": "New job, long hours, brunches and a car for every trip. A Dubai coach with 15 years of experience explains why expats lose their fitness here and shares a simple 3-day plan to get in shape with a busy schedule.",
    "publishedAt": "2026-11-12"
  },
  {
    "slug": "meal-prep-for-busy-parents",
    "title": "Meal Prep for Busy Parents: My 1-Hour Sunday Method (High Protein)",
    "excerpt": "Meal prep for busy parents without three hours in the kitchen. A coach and dad of two shares his 1-hour Sunday method: one protein, one carb, one vegetable, a different sauce every day, plus a shopping list and fridge tips.",
    "publishedAt": "2026-11-11"
  },
  {
    "slug": "how-to-squat-safely-after-40",
    "title": "How to Squat Safely After 40: Protect Your Knees and Build Strong Legs",
    "excerpt": "Worried squats will hurt your knees? Here is how to squat safely after 40: which squat to start with, step-by-step form, how to handle knee discomfort and a simple plan for busy parents.",
    "publishedAt": "2026-11-10"
  },
  {
    "slug": "workout-in-dubai-heat",
    "title": "Workout in Dubai Summer Heat: How Busy Parents Stay Fit Indoors and at Home",
    "excerpt": "How to keep your workout going in Dubai summer heat. A Dubai coach with 15 years of experience shares when to train, how to stay safe and hydrated, and a 22-minute indoor plan for busy parents.",
    "publishedAt": "2026-11-09"
  },
  {
    "slug": "22-minute-workout-build-muscle",
    "title": "Is a 22-Minute Workout 3x a Week Really Enough to Build Muscle?",
    "excerpt": "Can a 22 minute workout build muscle? A coach with 15 years of experience explains why short sessions work for busy parents, what makes them effective and how to structure 3 days a week.",
    "publishedAt": "2026-11-08"
  },
  {
    "slug": "how-to-lose-belly-fat-after-35",
    "title": "How to Lose Belly Fat After 35: What Actually Works for Busy Parents",
    "excerpt": "How to lose belly fat after 35 without crunches, fad diets or hours of cardio. A coach and dad of two explains why belly fat shows up, what actually works and a simple weekly plan for busy parents.",
    "publishedAt": "2026-11-07"
  },
  {
    "slug": "creatine-after-40",
    "title": "Creatine After 40: Should Busy Parents Take It? A Coach's Simple Guide",
    "excerpt": "Thinking about creatine after 40? A simple, no-hype guide for busy parents: what it does, how much to take, side effects people ask about, and when to talk to your doctor first.",
    "publishedAt": "2026-11-05"
  },
  {
    "slug": "strength-training-for-women-over-40",
    "title": "Strength Training for Women Over 40: A Simple 3-Day Plan for Busy Moms",
    "excerpt": "Strength training for women over 40 doesn't need hours in the gym. A coach with 15 years of experience shares a simple 3-day plan, how to start, what to expect and the mistakes that hold busy moms back.",
    "publishedAt": "2026-11-05"
  },
  {
    "slug": "how-much-protein-per-day-after-40",
    "title": "How Much Protein Per Day After 40? A Simple Guide for Busy Parents (No Counting)",
    "excerpt": "How much protein per day after 40 do you really need to keep muscle and lose fat? A coach and dad of two explains a simple hand-size method, easy family meals and the mistakes that hold busy parents back.",
    "publishedAt": "2026-11-04"
  },
  {
    "slug": "personal-trainer-dubai-cost",
    "title": "Personal Trainer Dubai Cost: What You Really Pay For (and How Busy Parents Get Value)",
    "excerpt": "Wondering about personal trainer Dubai cost? A Dubai coach with 15 years of experience explains what drives the price, what you should get for your money and how busy parents get the most value.",
    "publishedAt": "2026-11-02"
  },
  {
    "slug": "hotel-room-workout-no-equipment",
    "title": "Hotel Room Workout: A 22-Minute No-Equipment Plan for Busy Parents Who Travel",
    "excerpt": "Travelling for work and no time for the hotel gym? Here is my 22-minute hotel room workout with no equipment: two circuits, a 10-minute backup and simple rules to stay on track on the road.",
    "publishedAt": "2026-11-01"
  },
  {
    "slug": "how-to-deadlift-safely-after-40",
    "title": "How to Deadlift Safely After 40: A Coach's Step-by-Step Guide for Busy Parents",
    "excerpt": "Want to get stronger after 40 without hurting your back? Here is how to deadlift safely after 40: the right variation to start with, step-by-step form, how heavy to go and a simple weekly plan.",
    "publishedAt": "2026-10-31"
  },
  {
    "slug": "vitamin-d-deficiency-dubai",
    "title": "Vitamin D Deficiency in Dubai: Why It's So Common and What Busy Parents Can Do",
    "excerpt": "Sun almost every day, yet low vitamin D is common in Dubai and the UAE. A coach's practical guide for busy parents: why it happens, when to get tested and the simple habits that help.",
    "publishedAt": "2026-10-30"
  },
  {
    "slug": "increase-testosterone-naturally-after-40",
    "title": "How to Increase Testosterone Naturally After 40: A Coach's Guide for Busy Men",
    "excerpt": "Tired, softer around the middle and losing strength after 40? Here is how to increase testosterone naturally with the basics that matter: strength training, sleep, body fat, food and stress.",
    "publishedAt": "2026-10-29"
  },
  {
    "slug": "lose-weight-without-counting-calories-after-40",
    "title": "How to Lose Weight Without Counting Calories After 40: A Simple System for Busy Parents",
    "excerpt": "You can lose weight without counting calories after 40. Here is the simple plate system I use with busy parents: protein first, hand-sized portions and a few rules you can follow at a family dinner.",
    "publishedAt": "2026-10-28"
  },
  {
    "slug": "online-vs-in-person-personal-trainer-dubai",
    "title": "Online Personal Trainer vs In-Person Personal Trainer in Dubai: Which Is Right for a Busy Parent?",
    "excerpt": "Choosing a personal trainer in Dubai? Compare online coaching and in-person training for busy parents over 35, and find the option you will still be doing in six months.",
    "publishedAt": "2026-10-27"
  }
];

const withAutoPosts = (posts: Post[]): Post[] =>
  [...posts, ...autoPosts.filter(a => !posts.some(p => p.slug === a.slug)).map(a => ({ ...a }))];

const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const str = (v: unknown, fallback: string) => typeof v === "string" ? v : fallback;
const xml = (v: string) => v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;").replace(/'/g, "&apos;");

// Match the English blog's built-in articles and CMS fallback behavior.
export function resolveFeedPosts(payload: unknown): Post[] {
  const defaults = builtinPosts.map(p => ({ ...p }));
  if (!record(payload) || !Array.isArray(payload.posts)) return withAutoPosts(defaults);
  const posts = payload.posts.filter(record).map(raw => {
    const fallback = defaults.find(p => p.slug === str(raw.id, str(raw.slug, "")));
    return {
      slug: str(raw.slug, fallback?.slug ?? "").trim(),
      title: str(raw.title, fallback?.title ?? "Untitled"),
      excerpt: str(raw.excerpt, fallback?.excerpt ?? ""),
      publishedAt: str(raw.publishedAt, fallback?.publishedAt ?? new Date().toISOString().slice(0, 10)),
      enabled: typeof raw.enabled === "boolean" ? raw.enabled : true,
    };
  }).filter(p => p.slug);
  return withAutoPosts(posts.length ? posts : defaults);
}

export function renderFeed(posts: Post[], now = Date.now()): string {
  const items = posts.filter(p => p.enabled !== false && p.slug && Number.isFinite(Date.parse(p.publishedAt))
    && Date.parse(p.publishedAt) <= now)
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0, 50)
    .map(p => {
      const url = `${SITE}/blog/${encodeURIComponent(p.slug)}`;
      return `<item><title>${xml(p.title)}</title><link>${xml(url)}</link><guid isPermaLink="true">${xml(url)}</guid><description>${xml(p.excerpt)}</description><pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate></item>`;
    }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>BUSY STRONG 90 — Coach Milos</title><link>${SITE}/blog</link>
<description>Training and nutrition advice for busy fathers.</description><language>en</language>
<atom:link href="${SITE}/api/rss" rel="self" type="application/rss+xml" />
${items}
</channel></rss>`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).end();
  }
  // Use the same public credentials as the website, never an admin/service-role key.
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  try {
    if (!url || !key) throw new Error("Missing public Supabase configuration");
    const response = await fetch(`${url.replace(/\/$/, "")}/rest/v1/rpc/get_published_site_content`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_page_key: "blog", p_locale: "en" }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Published blog request failed: ${response.status}`);
    const feed = renderFeed(resolveFeedPosts(await response.json()));
    res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=300");
    return res.status(200).send(req.method === "HEAD" ? "" : feed);
  } catch (error) {
    console.error("[rss]", error instanceof Error ? error.message : "Feed unavailable");
    res.setHeader("Cache-Control", "no-store");
    return res.status(503).send("Blog feed temporarily unavailable");
  }
}
