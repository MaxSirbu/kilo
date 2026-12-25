/**
 * Which picture of RepDB (repdb.co) shows which exercise. An exercise is on the list only when the
 * picture has the same movement and the same equipment; a weighted variant uses the plain movement.
 * The files are brought by tools/pictures.mjs and are not part of the repository.
 */
const LIST = `
ab-wheel ab-wheel-rollout
arnold-press-dumbbell arnold-press
back-extension back-extension
back-extension-machine machine-back-extension
back-extension-weighted back-extension
battle-ropes battle-ropes
bench-dip bench-dips
bench-dip-weighted bench-dips
bench-press-barbell bench-press
bench-press-dumbbell db-bench-press
bench-press-machine chest-press-machine
bench-press-smith-machine smith-machine-bench-press
bent-over-row-barbell barbell-row
bent-over-row-cable cable-bent-over-row
bent-over-row-dumbbell bent-over-db-row
bent-over-row-smith-machine smith-machine-bent-over-row
bicep-curl-band banded-standing-curl
bicep-curl-barbell barbell-curl
bicep-curl-cable cable-curl
bicep-curl-dumbbell bicep-curl
bicep-curl-ez-bar ez-bar-curl
bicep-curl-machine machine-bicep-curl
bicycle-crunch bicycle-crunch
box-jump box-jump
box-squat-barbell barbell-box-squat
bulgarian-split-squat-barbell barbell-bulgarian-split-squat
bulgarian-split-squat-dumbbell bulgarian-split-squat
bulgarian-split-squat-smith-machine smith-machine-bulgarian-split
burpee burpees
chest-dip dips
chest-dip-assisted assisted-dips
chest-dip-weighted weighted-dips
chest-fly-cable cable-fly
chest-fly-dumbbell db-fly
chest-fly-machine machine-chest-fly
chest-press-cable cable-chest-press
chest-press-machine chest-press-machine
chest-supported-row-dumbbell chest-supported-db-row
chest-supported-row-machine chest-supported-machine-row
chin-up chin-ups
chin-up-weighted chin-ups
clean-barbell clean
clean-and-jerk-barbell clean-and-jerk
close-grip-bench-press-barbell close-grip-bench-press
close-grip-lat-pulldown-cable close-grip-lat-pulldown
concentration-curl-dumbbell concentration-curl
crunch crunches
crunch-cable cable-crunch
crunch-machine machine-seated-crunch
cycling cycling
dead-hang dead-hang
deadlift-barbell deadlift
deadlift-dumbbell dumbbell-deadlift
deadlift-trap-bar hex-bar-deadlift
decline-bench-press-barbell decline-bench-press-barbell
decline-bench-press-dumbbell decline-bench-press
decline-bench-press-smith-machine smith-machine-decline-bench-press
decline-push-up decline-push-up
diamond-push-up diamond-push-ups
elliptical elliptical-trainer
face-pull-cable face-pull
farmers-walk-dumbbell dumbbell-farmers-walk
farmers-walk-kettlebell kettlebell-farmers-walk
floor-press-barbell floor-press
floor-press-dumbbell dumbbell-floor-press
front-raise-barbell barbell-front-raise
front-raise-cable cable-front-raise
front-raise-dumbbell dumbbell-front-raise
front-squat-barbell front-squat
front-squat-smith-machine smith-machine-front-squat
glute-bridge glute-bridge
glute-bridge-band banded-glute-bridge
glute-bridge-barbell barbell-glute-bridge
glute-kickback glute-kickback
glute-kickback-cable cable-kickback
goblet-squat-dumbbell db-goblet-squat
goblet-squat-kettlebell goblet-squat
good-morning-barbell good-morning
hack-squat-machine hack-squat
hammer-curl-cable cable-hammer-curl
hammer-curl-dumbbell hammer-curl
handstand-push-up handstand-push-ups
hanging-knee-raise hanging-knee-raise
hanging-leg-raise hanging-leg-raise
hanging-leg-raise-weighted hanging-leg-raise
hip-abduction-band banded-seated-hip-abduction
hip-abduction-machine hip-abduction
hip-adduction-machine hip-adduction
hip-thrust-barbell hip-thrust
hip-thrust-dumbbell dumbbell-hip-thrust
hip-thrust-smith-machine smith-machine-hip-thrust
hollow-hold hollow-body-hold
incline-bench-press-barbell incline-bench-press
incline-bench-press-dumbbell incline-db-press
incline-bench-press-smith-machine smith-machine-incline-bench-press
incline-chest-fly-dumbbell incline-dumbbell-fly
incline-curl-dumbbell incline-db-curl
incline-push-up incline-push-ups
inverted-row inverted-row
inverted-row-weighted inverted-row
jump-rope jump-rope
jumping-jack jumping-jacks
kettlebell-swing kettlebell-swing
landmine-press-barbell landmine-press
lat-pulldown-cable lat-pulldown
lat-pulldown-machine lat-pulldown
lateral-raise-cable cable-lateral-raise
lateral-raise-dumbbell lateral-raise
lateral-raise-machine plate-loaded-lateral-raise
leg-extension-machine leg-extension
leg-press-machine leg-press
leg-raise lying-leg-raise
lunge lunge
lunge-barbell barbell-lunge
lunge-dumbbell db-lunge
lying-leg-curl-machine leg-curl
mountain-climber mountain-climbers
nordic-curl nordic-hamstring-curl
one-arm-row-cable one-arm-seated-cable-row
one-arm-row-dumbbell single-arm-db-row
overhead-press-barbell ohp
overhead-press-dumbbell dumbbell-shoulder-press
overhead-press-machine machine-shoulder-press
overhead-press-smith-machine smith-machine-shoulder-press
overhead-tricep-extension-cable cable-overhead-tricep-extension
overhead-tricep-extension-dumbbell overhead-tricep-extension
overhead-tricep-extension-ez-bar ez-bar-overhead-extension
pallof-press-band banded-pallof-press
pallof-press-cable cable-pallof-press
pendlay-row-barbell pendlay-row
pistol-squat pistol-squat
pistol-squat-weighted dumbbell-pistol-squat
plank plank
preacher-curl-barbell barbell-preacher-curl
preacher-curl-dumbbell db-preacher-curl
preacher-curl-ez-bar preacher-curl
preacher-curl-machine machine-preacher-curl
pull-up pull-up
pull-up-assisted assisted-pull-ups
pull-up-weighted weighted-pull-up
pullover-dumbbell db-pullover
push-press-barbell push-press
push-press-dumbbell dumbbell-push-press
push-press-kettlebell double-kettlebell-push-press
push-up push-up
push-up-weighted push-up
rack-pull-barbell rack-pull
reverse-curl-barbell reverse-curl
reverse-curl-dumbbell db-reverse-curl
reverse-curl-ez-bar ez-bar-reverse-curl
reverse-fly-cable cable-reverse-fly
reverse-fly-dumbbell dumbbell-reverse-fly
reverse-fly-machine machine-reverse-fly
reverse-lunge bodyweight-reverse-lunge
reverse-lunge-barbell barbell-reverse-lunge
reverse-lunge-dumbbell reverse-lunge
reverse-wrist-curl-dumbbell db-reverse-wrist-curl
romanian-deadlift-barbell romanian-deadlift
romanian-deadlift-dumbbell dumbbell-romanian-deadlift
romanian-deadlift-smith-machine smith-machine-rdl
rowing-machine rowing-machine
running running
russian-twist russian-twist
seated-calf-raise-machine seated-calf-raise
seated-leg-curl-machine seated-leg-curl
seated-overhead-press-barbell seated-barbell-overhead-press
seated-overhead-press-dumbbell seated-db-press
seated-row-cable seated-cable-row
shrug-barbell shrug
shrug-dumbbell db-shrug
shrug-machine plate-loaded-shrug
shrug-smith-machine smith-machine-shrug
side-bend-dumbbell dumbbell-side-bend
side-plank side-plank
single-leg-romanian-deadlift-dumbbell single-leg-romanian-deadlift
single-leg-romanian-deadlift-kettlebell one-arm-single-leg-kettlebell-romanian-deadlift
sit-up sit-ups
sit-up-weighted sit-ups
skullcrusher-barbell skull-crusher
skullcrusher-dumbbell db-skull-crusher
skullcrusher-ez-bar ez-bar-lying-tricep-extension
snatch-barbell snatch
snatch-dumbbell dumbbell-snatch
spider-curl-dumbbell spider-curl
spider-curl-ez-bar ez-bar-spider-curl
squat bodyweight-squat
squat-barbell squat
squat-dumbbell db-squat
squat-kettlebell kettlebell-squat
squat-smith-machine smith-machine-squat
stair-climber stair-climber
standing-calf-raise bodyweight-calf-raise
standing-calf-raise-barbell barbell-calf-raise
standing-calf-raise-dumbbell dumbbell-calf-raise
standing-calf-raise-machine standing-calf-raise
standing-calf-raise-smith-machine smith-machine-calf-raise
stationary-bike stationary-bike
step-up step-ups
stiff-leg-deadlift-barbell stiff-leg-deadlift
straight-arm-pulldown-cable straight-arm-pulldown
sumo-deadlift-barbell sumo-deadlift
sumo-deadlift-kettlebell kettlebell-sumo-deadlift
t-bar-row t-bar-row
thruster-barbell thruster
treadmill treadmill-running
tricep-dip dips
tricep-dip-assisted assisted-dips
tricep-dip-weighted weighted-dips
tricep-kickback-cable cable-tricep-kickback
tricep-kickback-dumbbell tricep-kickback
tricep-pushdown-cable tricep-pushdown
turkish-get-up-kettlebell kettlebell-turkish-get-ups
upright-row-barbell upright-row
upright-row-cable cable-upright-row
upright-row-dumbbell dumbbell-upright-row
walking walking
walking-lunge walking-lunge
wall-sit wall-sit
wrist-curl-barbell barbell-wrist-curl
wrist-curl-cable cable-wrist-curl
wrist-curl-dumbbell dumbbell-wrist-curl
`;

export const PICTURES: ReadonlyMap<string, string> = new Map(
  LIST.trim()
    .split('\n')
    .map((line) => line.split(' ') as [string, string]),
);

/** Held positions and steady movements have one picture instead of a start and a peak. */
const SINGLE = new Set(
  'battle-ropes burpees cycling dead-hang elliptical-trainer dumbbell-farmers-walk kettlebell-farmers-walk hollow-body-hold jump-rope plank running side-plank stair-climber stationary-bike treadmill-running walking wall-sit'.split(
    ' ',
  ),
);

export function picturesOf(exerciseId: string): string[] {
  const name = PICTURES.get(exerciseId);
  if (!name) return [];
  const frames = SINGLE.has(name) ? ['main'] : ['start', 'peak'];
  return frames.map((frame) => `/pictures/${name}-${frame}.webp`);
}
