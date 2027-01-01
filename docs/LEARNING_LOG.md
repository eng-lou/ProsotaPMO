# Prosota — Learning Log (Plain English)

## 2026-11-16 - Temporary equipment appearance and lifetime

Activity-fitted path objects were still receiving the linked construction profile's tint, opacity and cut-away transforms. Treat these objects as temporary equipment: apply the activity start/finish as a visibility window while preserving authored material appearance. Switching from a previously applied profile restores its original colour, opacity, clipping and pose through the existing restoration path. Subsequent idle frames avoid the material traversal. Source assets, material mappings and activity assignments are unchanged.

Activity-fitted movement and visibility now both use the construction date reference. Independent camera actor/presentation clocks continue to control manual routes only. The visibility window is start-inclusive and finish-exclusive, so equipment disappears at finish and reappears correctly on reverse scrubbing. Simulator-owned poses retain their override. Scope: objects whose Journey timing is fitted to an activity; ordinary linked construction objects retain their profile effects.

Validation: 404 frontend tests passed, 2 skipped. Added regression for restoration from a faded/tinted profile, start/finish boundaries, reverse scrubbing, missing activity dates and returning to ordinary profile animation. Live loader playback still requires verification after deployment.

## 2026-11-16 - Activity-timed equipment paths

An object/activity assignment did not control its separate route clock. A 134-second route could therefore outlast a short scheduled vegetation activity. Added explicit Journey timing selection using the object's assigned activities. Activity-fit maps route progress (including existing pause/reverse keys) to the current activity start/finish and hides the outer motion group before start and at/after finish. Reverse scrubbing restores it. Manual routes retain their stored timing, and switching back preserves original keys/speed/start. Embedded distance-driven clips follow the fitted travel; independently authored rig keys are not retimed by this option.

The activity ID is persisted in PathMotion; missing/invalid dates hide fitted equipment rather than silently falling back to a long manual journey. Range/tracks use fitted dates. Runtime fitted keys are memoized per motion/dates. Simulator pose ownership retains its own visibility. Requires both backend schema and frontend deployment. No user project assignments or materials were modified.

Validation: 403 frontend tests passed, 2 skipped; new tests exercise playback speeds, start/finish boundaries, reverse scrubbing, rescheduling and proportional pause keys. Schema checks verified legacy/manual compatibility, activity ID serialization and malformed UUID rejection. Live project interaction remains unverified.

## 2026-11-16 - Add children and move directly between WBS groups

Add Activity now uses the single checked row (or open detail row when none is checked) as parent, expands that parent and opens/selects the new child. The existing hierarchy service promotes a task with children to WBS while retaining its ID and attachments; summary dates roll up from children. Multiple checked rows require choosing one parent. Duplicate clicks are blocked during creation.

Dragging onto the middle half of a WBS inserts inside it; row edges insert before/after and inherit that row's parent. The server validates period, archive status and ancestor cycles before mutation. Entire subtrees retain IDs and child relationships. CPM recalculates only for changed parentage; sibling reordering keeps its cheaper path. This requires frontend and backend deployment together.

Validation: production frontend build and 401 frontend tests passed (2 skipped). Full activity suite stopped at a variance-days assertion outside the changed move path. All 13 focused hierarchy/move/create tests passed against a separate disposable PostgreSQL database. The user's live project has not been directly operated.

## 2026-11-16 - Leaf background cutouts and initial linked visibility

The reported opacity problem is the rectangle surrounding the leaf, not whole-leaf opacity. The saved American beech GLB has an OPAQUE leaf material and fully opaque texture alpha. Existing texture alpha alone cannot repair that asset. Added an explicit material option, Remove plain background, that removes near-uniform border-connected colour and retains enclosed leaf pixels. The derived texture is cached per source, uses a separate Three Source, and leaves the original image/material data untouched. Select the array and edit its leaf material to inherit the setting across instances; Original reverses it. This is intended for plain backgrounds, not arbitrary photographs.

Separately, alphaHash is not represented by GLTFExporter. Array snapshots now encode hashed cutouts as glTF MASK and preserve the authored cutoff. Browser render tests cover export/reload, existing alpha repair, opaque-background repair, and original texture isolation.

Async timeline bindings could publish after the demand canvas became idle. Both animation gates now invalidate and request a frame when targets are committed, so linked visibility need not wait for selection. No per-frame model scan was introduced. Regression coverage checks this completion path; the user's live fence has not been directly reproduced.

Validation: 401 unit tests passed, 2 skipped; browser batch, import, context recovery and foliage fixtures passed. Foliage pixels: opaque card 3364, repaired 847, leaf opacity 1. User project storage and assignments were not reset or edited. Do not claim recovery of the user's previously lost materials: the attempted recovery did not restore their desired appearance.

## 2026-11-16 - Destructive error recovery removed; material recovery

The error screen's "Reset saved view settings" deleted every Prosota-prefixed
localStorage/sessionStorage key. Material mappings are stored under
prosota_4d_realistic_material_map_<projectId>; this was destructive project
appearance loss, not just a layout reset. User confirmed using that button.
Removed the option and its deletion function completely. Reload remains.
Added a regression guard against browser-data deletion in error recovery.
Read-only examination of local Chromium LevelDB recovered the pre-deletion
web material values and separate Preview values. Recovery copies are outside
the repository; no personal mappings are committed. The restore script writes
only missing/empty original project mapping keys and retains newer mappings.
The user subsequently confirmed the IFC loaded after a delay. Do not equate
an empty IFC panel during restoration with deleted source or link records.
Materials require Realistic Materials mode; reset had selected Rendered PBR.

## 2026-11-16 - WebGL startup recovery

User confirmed `Error creating WebGL context` after reload. The matching
production stack points to R3F Canvas. The browser/driver reason is unknown;
this is a context allocation failure, not proof of a model/animation defect.
All six R3F entry points now try default GPU preference without antialiasing
if the normal high-performance context request fails. Section stencil,
capture drawing buffers and logarithmic depth are preserved. A local error
boundary leaves the surrounding workspace available and offers fresh-canvas
retry. Other code failures still propagate to diagnostic error handling.
No project data or saved settings are cleared. Existing R3F renderer disposal
is retained. This cannot force a blocked or failed browser GPU to recover.

Validation: 396 unit tests passed, two optional skips; TypeScript/production
build passed; Chromium batch, import and context suites passed. The new test
mounts real React/R3F, denies contexts, verifies local containment and then
allows only the compatibility request and verifies successful retry and
required buffers. These are controlled recovery tests, not a claim that the
user's GPU failure was reproduced physically. Git staging was blocked by
read-only index access in this session; prepared publish-web-context-fix.ps1.

## 2026-11-11 - User export confirms excavation source geometry

Read C:/Users/Maro/Downloads/Excavation _ result.glb. All 70 triangles match
candidate 0217dfc4-80f1-400a-a797-b0444c6e4a82.glb exactly, including vertex
coordinates and winding. Export has two opaque double-sided materials, no node
transforms and the same 50 mm thickness. Confirms source mesh correspondence;
does not prove runtime clipping or shader state is correct because static GLB
export does not retain those effects. No geometry repair justified yet.
Next actual-instance check: seek before T-0004 Clear Vegetation starts, keeping
object isolated and camera fixed. This separates activity clipping from the
remaining per-instance material/section state without unlinking or editing.
No source or project mutation other than this investigation log.

## 2026-11-11 - AO-off screenshot rules out required postprocessing cause

Latest screenshot shows isolated Excavation - result still breaking up with
Shadows AND Ambient Occlusion unchecked. AO is not required to produce the
failure. Standalone candidate GLB remains clean, so it has not reproduced the
active instance state. Need the current selected object's static-pose export
to compare against the candidate source, including its current transform.
Avoid further generic fixtures or treating the guessed source asset as a
confirmed Tower Project record. Scale symptom remains unresolved. No code
change or release in this step.

## 2026-11-11 - Saved excavation renders clean outside full viewport

User ran excavation-isolation-render; actual candidate asset loads as two meshes
with 133.5617 x .05000019 x 84.6897 dimensions and no WebGL errors. Reviewed
wide gravel unlinked/frame zero/just-started/mid-removal and unlit unlinked:
no large triangular holes or severe horizontal breakup matching user images.
This does not prove the active project's placement or settings are correct.

User screenshot has Ambient Occlusion enabled. The standalone fixture omits
the full EffectComposer/N8AO path, whose depth-buffer issues are already noted
in Viewport3D.tsx. Next discriminate in the actual viewport: leave isolated
Excavation - result, camera and date fixed; switch Ambient Occlusion off.
Do not conclude CSG repair or shadow bias is needed from current evidence.
Scale symptom remains open. No production edit or new installer in this step.

## 2026-11-11 - Tower Project named objects and isolated excavation evidence

User identified Closed shape / water (green surface) and Excavation - result.
Reports result also breaks up in isolation with shadows off, and Z scale appears
ineffective. Screenshots show two material slots and a Clear Vegetation link.
Treat geometry/material/clipping and transform behaviour together; touching
separate objects is insufficient to explain the isolated failure.

Read saved site assets without modifying them. Candidate 0217dfc4-80f1-400a-
a797-b0444c6e4a82.glb has a Result node, two double-sided opaque materials,
133.56 x 84.69 m footprint, 50 mm thickness and 70 triangles with no exact
duplicate triangles. Not yet confirmed as active instance by project record.
Created excavation-isolation-render diagnostic using its actual bytes and
production parseAsset/material/animation code: authored, compacted gravel,
unlit; close/wide; unlinked, frame zero, just-started and mid-removal, no shadows.
Bundle compiles. Saved project geometry untouched. Needs user-run Electron due
to ongoing command-environment startup limitation. No production fix claimed
and no new installer built.

## 2026-11-11 - Depth-priority candidate rejected and removed from production

Read saved depth-overlap result: baseline AND candidate match the reference
exactly in every sampled region. reproduced=false means corrected=true is not
proof of a fix. Vegetation regression also failed strict reverse equality at
25% (four channel values differ by one level); all other checks passed.
Removed the candidate hook and its call sites from production, retaining it
only in desktop/tests/experimentalFadeDepth.ts for reproducibility. No change
to thresholds to manufacture a pass. Original .7 shadow/opacity corrections
remain. Need actual affected scene geometry, placement and camera for the next
reproduction; generic slabs have not established the reported failure. No new
installer, project data or Stable publishing changes.

## 2026-11-11 - Candidate depth tie correction (GPU verification pending)

User clarified the first wide screenshot already had Shadows OFF; the second
has Shadows ON. The remaining wide-view bands therefore do not require shadow
rendering. Previous shadow-bias diagnosis was not established.

Added animation-only colour-pass depth priority (four 24-bit depth steps) after
the logarithmic depth calculation. Disabling depth writes alone leaves depth
tests competing at touching faces. Candidate keeps depth tests enabled, does
not move saved geometry or change shadow depth, and resets at opaque endpoints
and unlink in the site path. Existing display variants receive the same state.
This is a candidate, not a verified fix for the actual saved scene.

Ten focused CPU tests and TypeScript pass. New depth-overlap-render.cjs fixture
compares uncorrected and corrected touching slabs against a depth-independent
reference at close/wide distances and three fade positions; separately checks
foreground occlusion. A pass requires reproduced baseline error as well as
correction. Bundle compiles. Electron still exits without a GPU result through
the command environment; user must run the fixture and original vegetation
regression in normal PowerShell. No new installer packaged; .7 remains the last
verified build. Project data untouched.

## 2026-11-11 - Wide diagnostic result is inconclusive for reported bands

User ran the wide diagnostic successfully. Current settings produce maximum
red-channel shadow differences of 2/255 at mid-removal, close and wide; all
pixels remain below the >8 threshold. Depth-bias variant is worse (max 8).
Front-face-only removes the diagnostic surface at mid-removal because clipping
has removed its top face: this is NOT a valid fix. Reviewed wide midpoint,
shadows-off and front-faces images. No production change justified by these
measurements. The severe bands in the actual scene remain unreproduced; require
the same actual wide view at the same timeline position with Shadows disabled
to distinguish remaining depth overlap from shadow-map artefacts. No new build.

## 2026-11-11 - Wide-view touching-surface issue remains open

User reports Preview .7 fixes touching surfaces close up, but wide views still
show bands; screenshot supplied. Do not treat the previous synthetic GPU pass
as full resolution. Original vegetation fixture omitted the soil shadow caster
and used fixed shadow bias, whereas ShadowFrustumSync scales normal bias with
camera distance. Thin double-sided touching slabs during Y-negative clipping
also need comparison against depth overlap.

Added desktop/tests/wide-surface-render.cjs and its fixture: close/wide views,
opaque/mid-removal, shadows on/off, soil-caster disabled, front-face-only and
normal-versus-depth-bias diagnostic variants. Saves images and pixel metrics;
explicitly diagnosticOnly, not a release test or a claimed correction. Bundle
compiles. Electron still produces no rendered result through this command
environment. Awaiting user-run GPU diagnostic before changing production code
or issuing another installer. Existing Preview .7 and project data unchanged.

## 2026-11-11 - Local Preview 0.2.49-preview.7 installer verified

User completed package:preview in normal PowerShell. Verified the resulting
Prosota-Planner-Preview-0.2.49-preview.7-Setup.exe (282,818,512 bytes) against
its final release manifest. SHA-256:
DF7F58FDD7F3F05A174F2732BA5F1826951DE01F11FB8CD69A67A8D06DC1F0C0
Packaged app.asar identifies Preview 0.2.49-preview.7; all 55 bundled UI files
match the built UI and the backend source fingerprint matches. Installer is
unsigned, as configured. The earlier packaging blocker is resolved by this
user-run build. Installer not launched and project data not modified.

Synthetic GPU regression passes all eight checks, including fading shadows and
exact forward/reverse frame equality. Full saved-project reproduction remains
outstanding; do not claim every original surface streak is confirmed resolved.
Nothing published to Stable or the public release catalogue.

## 2026-11-11 - Vegetation GPU regression passes; local Preview preparation

Read the user's saved desktop/.test-data/vegetation-render/result.json directly:
all eight checks passed. Shadow energy falls [69116, 38403, 7072, 0] for opacity
[1, .5, .1, 0]. All four reverse frames match forward frames byte for byte.
Reviewed frame-zero, midpoint and completed screenshots: vegetation is visible
initially, fades with its shadow, and is absent at completion. This verifies the
synthetic scene, not the user's complete saved project or every reported streak.
25 focused CPU tests pass; TypeScript passed after the shader fix. Desktop UI
build, Preview identity test and saved section-box schema round trip pass.

Compared the newer D: Preview source against this checkout. Frontend sources
match; restored missing SiteSectionBox schema support to avoid a saved-project
regression and reused the newer bundled backend only after its source fingerprint
matched the reconciled sources. Retained the newer November 8-10 learning entries.
Prepared local 0.2.49-preview.7 with the existing Preview application/data identity.
Packaged app.asar identifies Preview 0.2.49-preview.7 and all 55 UI files match
the built UI. Backend fingerprint matches. Installer creation is still BLOCKED:
default packaging could not reach GitHub; using local Electron and cached NSIS
reached installer creation, then failed to spawn makensis.exe (spawn UNKNOWN)
inside the command sandbox. No completed new installer exists. Run npm.cmd
--prefix desktop run package:preview from normal PowerShell to finish packaging.
No project data edited and no Stable or public publishing performed.

## 2026-11-11 - First vegetation GPU result and packed-shadow correction

User ran the regression outside the command sandbox after fixing the runtime
ACL. It rendered without WebGL errors, but FAILED reverseScrub and shadowsFade.
Shadow energies were [69116, 87692, 93875, 0]. Clone restoration, selection round
trip, frame-zero material state and transparent depth checks passed in this
synthetic scene only.

Installed Three RGBADepthPacking and distance shaders initialise alpha to 1
and ignore material.opacity. Added a composed shader hook with a live opacity
uniform before alpha hashing for both passes. Nine focused CPU tests pass.
Expanded reverse-scrub output to record every frame's pixel differences and
save reverse screenshots, without relaxing the comparison. The command sandbox
still cannot produce a GPU result. User rerun is required; neither the shadow
fix nor reverse scrubbing is yet visually verified. No release packaged.

## 2026-11-11 - Vegetation rendering investigation (not release verified)

The active C: workspace contains the recent rendering source edits, but its
desktop package metadata is still Stable 0.2.47. The D: copy's metadata says
Preview 0.2.49-preview.6 and its learning log contains later November 9/10
entries. Do not package the C: metadata unchanged or describe the existing
Preview installer as a verified build of this investigation.

Found and corrected specific code paths: site animation did not enable
clipShadows; a fully visible grow/remove endpoint still clipped exactly on the
geometry boundary; IFC/mesh timeline fading did not update depth writes; and
Three r169 does not copy opacity/alphaHash into shadow passes. Shadow callbacks
now read the current draw-group material and use independent shadow materials,
including cloned site assets. Footprint masks compose with these passes. Reverse
scrubbing restores material depth and visibility while preserving guide-only
surfaces. No project files or databases were edited.

Validation: 25 focused tests passed (animation, reverse scrub, draw-group shadow
state, animated bounds, realistic materials and footprint geometry). TypeScript
and the desktop UI build passed before the final footprint-composition edit;
TypeScript was rerun afterwards. A new offscreen regression scene is in
desktop/tests/vegetation-render.cjs and vegetation-render.fixture.ts.

Visual verification remains BLOCKED. Electron exits before app startup with
status 2147483651. Diagnostic stderr identifies install_dir_access.cc:52: the
runtime directory has an AppContainer SID ACL but no ALL APPLICATION PACKAGES
read entry. A separate temporary runtime also failed to start. No ACLs were
changed. The test has not rendered, and these changes are not evidence that
the reported surface streaks or disappearing trees are fully resolved. Next:
run the regression scene in a working desktop execution environment, reproduce
the actual saved vegetation scene, review shadows-on/off and selection at frame
zero, finish any remaining fixes, reconcile Preview build metadata, and package
and verify a local Preview installer. Nothing was published to Stable.

## 2026-11-10 - Picking visible objects and scrolling the IFC reload list

An imported object could intercept a viewport click when Hide or Isolate hid one of its parent groups. The viewport now checks each hit and its parents before it chooses the object or clears the selection. A desktop mouse test places a GLB in front of a ground shape, clicks the ground and its opening, then restores the GLB with Show All.

The IFC Reload dialog keeps the selection count, bulk actions and restore controls in view while the element list scrolls. A desktop test with 71 walls reached the final checkbox and restored only that wall at three window sizes, including 150% zoom.

## 2026-11-10 - Remove a saved selection glow from excavation inserts

An older Fort Tower intersection saved Prosota's blue selection glow and mixed selection colour on the outer faces of the cut insert. On reopening, the insert's side now inherits the base finish when the old exporter layout, side geometry and material signature match. The loader keeps any explicit rim override.

A desktop render checked both original assets together, before and after selecting and deselecting them. At the same elevation with a 1 mm lateral gap, the old finish exposed a blue hairline. The corrected finish eliminated the blue pixels. The check also covered flush placement, a slightly raised insert, and an intentional emissive material.

## 2026-11-09 - Align ground textures across separate objects

In Materials, expand Texture scale and direction and choose Site coordinates on each adjoining finish. Match the finish, tint, scale and direction, place the top faces flush, and set edge fade and corner radius to zero along the join. Object coordinates remain the default. Site alignment controls the built-in finish and keeps both placements independently selectable and schedulable.

An offscreen desktop render compared an intact soil surface with two separate pieces, one using a rotated IFC instance in millimetres. The site-aligned frames matched pixel for pixel. Object-local mapping reproduced the pattern break.

## 2026-11-09 — Excavation cut-face finish

Fort Tower’s 50 mm working platform had a narrow cyan face around the excavation. The saved result contained the soil-removal tool’s cyan IFC material on the inside of the cut. Excavation, subtraction and intersection now give new cut faces the base solid’s main finish. Bases with several materials use the largest surface by area for the cut. Unions retain both solids’ finishes.

The asset loader also recognises the older cyan through-cut in the saved platform. Its rim follows the platform’s finish and honours explicit material edits to the rim. A close-up render of the saved Fort Tower result verified the correction with its original geometry.

## 2026-11-09 — Move collections and duplicate planning objects

Selecting a collection of imported parts now gives it one move handle at the centre of its geometry. The Properties panel also accepts X, Y and Z distances in metres. Moving the selection is one Undo operation.

Duplicate creates separate placements in 3D Site tools at the source positions and selects the new objects. For IFC, each selected element becomes an independent static planning asset, including all its mesh pieces. The source IFC keeps its identity and schedule links. Site asset placements reuse the existing library geometry. A desktop check dragged seven collection members with the viewport arrow, moved their copies by a second offset, then verified Undo, Redo and reopened placements. A separate IFC wall round trip verified that the original file was byte-for-byte identical.

## 2026-11-09 — Planner Preview 0.2.49-preview.1

Preview Web and Windows pick up the Stable 0.2.48 fixes for IFC reload and visibility, collections, sectioning and measurements on site objects. Both Preview release cards now identify the matching build and the desktop card points to its versioned installer.

## 2026-11-08 — Planner Stable 0.2.48

Promotes the eight 0.2.48 Preview builds to Stable. The web app and Windows installer include selected-surface opacity, IFC camera and clearance guides, complete-element transforms, texture scaling, HDR environments, scene lights, temporary ground finishes, surface wear and feathered edges. Existing material settings carry forward when a project reopens.

Selective IFC reload now restores checked geometry from the open model. Fort Tower testing covered 67 elements including 44 skip-bin pieces, partial restore and a second restore without duplicates. Hide and Show All respect both manual visibility and timeline visibility during playback, while paused and after orbiting.

Collections can include individual site placements, shape-operation results, fences, arrays and reconstructed objects alongside imported elements. Membership follows the placement through a rename or regeneration. Section boxes can be created from a site selection, saved with the object, and used to cut both site geometry and imported models. Measurements use the selected instance’s world transform and snap to non-indexed shape geometry. Activity isolation, Select Unassigned, framing mixed selections and collection-based clash inputs also recognise site objects. A desktop UI check selected a six-metre extrusion in 3D Site tools, added it to a collection, hid, restored and isolated it, created a section, measured a 36 m² face in the viewport and reopened its saved section.

## 2026-11-08 — Surface edges blend into the ground (Preview 0.2.48-preview.8)

The edge fade could leave a pale outline even over solid soil. The previous renderer reduced both sample coverage and pixel opacity, allowing the window background to show through. Fully covered gravel now keeps its depth, and its feathered edge blends with the surface behind it. Existing fade widths and corner settings apply when the project reopens.

The desktop check compares compacted gravel at a 2.6 m fade against the expected mix of gravel and soil at each pixel, with selection on and off. It also checks the same edge against a transparent background. The Fort Tower road checks cover narrow sections, overlapping surfaces and resetting the fade.

## 2026-11-08 — Wheel tracks and uneven ground on a selected surface (Preview 0.2.48-preview.7)

Materials → Material mapping → Surface wear layers wheel tracks or disturbed ground over the selected object's material slot. Haul road starts with one pair of tyre tracks. Automatic tracks follow the slab footprint and connect its branches. For a particular traffic movement, draw one or more vehicle centrelines in Paths and select them under Guide paths. A closed path or a polygon or circular zone can limit either effect. The saved settings refer to the guides by ID, so editing a guide updates the wear. A missing boundary suppresses the overlay until another boundary is chosen. Groove depth and unevenness affect shading. The model geometry and takeoff use the original surface.

An edge fade previously put the entire road into the transparent rendering pass. An overlapping pad could draw over its opaque middle. Solid surfaces now keep depth at covered samples, and fade width is limited separately on narrow patches. All 25 temporary road sections in the Fort Tower IFC test retained an opaque centre at 0.6 m. The desktop checks also exercised repeated resets, layered pads drawn in both orders, and a path and zone applied to a separate material.

## 2026-11-08 — Fading ground edges and rounding corners (Preview 0.2.48-preview.6)

In Materials → Material mapping → Surface edges, a selected surface has independent edge fade and corner radius settings in metres. Fade can follow the entire perimeter or just the two ends of the footprint's long axis. The viewport builds a mask from the mesh's projected footprint. Perimeter mode includes curved boundaries and holes, while the triangles inside a slab form one continuous surface. Zero resets either slider. These are appearance settings, so quantities and measurements use the original model.

Tested the controls with a saved element-specific mapping on one of Fort Tower's 25 temporary-road slabs. Reset restored the original rendered pixels. A separate rectangular test measured the fade from opaque in the middle to nearly transparent at the rim, and confirmed that rounding alone clipped the corner while keeping the long edge solid. The preview includes the corrected wheel-worn material.

## 2026-11-08 — Wheel-worn haul roads (Preview 0.2.48-preview.5)

The previous finish baked two continuous dark ruts into a repeating tile. The pattern ran across a bend as readily as it ran along a straight. The revised material uses compacted earth, exposed grit and short, fading tyre impressions. Two offset texture samples and broader dust variation break up the repeat at site scale. The finish suggests traffic wear independently of any vehicle animation.

Compared both versions in the desktop renderer using 25 temporary road slab placements extracted from Fort Tower at the same camera position and lighting. A regression test measures coherent bands across the texture. Existing assignments use the revised finish on reopening.

## 2026-11-08 — Temporary ground and site lighting (Preview 0.2.48-preview.4)

The Fort Tower compound needs different finishes for vehicle tracks, settled earth, cabin bases and working pads. Six repeatable textures can now be assigned to existing material slots or chosen while creating a closed shape. The wheel marks and mat joints use the texture direction control. The desktop renderer produced six distinct finishes on the same rectangular pad. The geometry check also confirmed that switching finishes preserved all four corners.

Place a Point, Sun, Spot or Area light from **3D Site tools → Layout tools → Illumination**. Picking a surface starts the emitter three metres above it. Exact position and the viewport transform controls allow alignment to a fixture. **Scene lights** controls these emitters and lights inside imported models. The desktop check measured each light illuminating a test surface, switched them off, and reopened a saved Area light.

Viewport interactions can consume a click before a floating colour picker receives it. The picker now handles outside pointer presses before the viewport, and Enter accepts a typed colour and closes it. Tested both paths after colour edits and checked cancellation with Escape.

## 2026-11-08 — HDR and EXR environment uploads

Preview saved the 4096 × 2048 HDR on disk, then tried to fetch the image from a base64 URL that the desktop connection policy blocks. The viewport now reads the file bytes directly. A replacement is decoded before saving, so a damaged file leaves the current environment available. Choosing a valid upload switches from Real-Time Sky to the uploaded lighting.

Tested the stored panorama and a Blender studio EXR in a separate desktop rendering session. Both appeared as backgrounds and produced the same rendered pixel after saving and reopening with an empty file cache. Also checked a failed replacement and clearing the saved map.

## 2026-11-07 — Moving a complete IFC element

The viewport gizmo and Location fields previously edited the first piece of an IFC element. An OfficeBox container in Fort Tower has 56 pieces, the Sunbelt Twin Office cabin has 291, and the Wallace sliding gate has 45. The remaining pieces stayed behind. Each product now has a shared placement for editing, while its individual surfaces remain available for material edits and animation. The location fields use scene metres and convert to feet when requested.

Reopening a project and reloading an IFC now resolve each saved placement by GlobalId, including elements still in the render batch. Existing saved positions use the same reference point as before. A local test dragged each of the three Fort Tower products up three metres with the viewport controls, checked every piece and its neighbouring instance, undid and redid the moves, and loaded the IFC again with the saved placements. Entering another two metres in the Location panel moved each complete product by that distance. Switching the display to feet showed the equivalent position.

## 2026-11-07 — Fort Tower camera guides, clearance zones and texture scale

In Realistic Materials, camera fields of view and gate clearance volumes with an explicit IFC surface style now appear as dashed outlines. Choose **Guide display → Filled surface** to use the IFC transparency, then change **Surface opacity** to edit that finish on the selected element. The physical camera housing, glass bubble and gate frame have their own finishes. **3D View Properties → Effects → Imported lights** switches model light sources together while the fixture meshes remain in view.

Fort Tower stores its site slab geometry in millimetres and applies a scale of 0.001 when placing it. The procedural finishes used the raw vertex coordinates, shrinking the pattern a thousandfold. They now measure texture repeats in metres. On the same 16 m patch, the mown lawn repeat is 0.45 m at 0.25× and 7.2 m at 4×. A render comparison checked both the batched and individually selected slab.

The local renderer check used two Vivotek cameras, the Wallace gate and the Overall Site slab extracted from the original IFC. Switching one camera to a 5% filled surface kept the other camera outlined and the housing opaque. The exported IFC values were 20% opacity for the camera field and 15% for the clearance surface. A separate check imported the project's light.fbx through the site asset converter and toggled its spotlight.

## 2026-11-07 — Stable 0.2.47 · Material edits follow the viewport selection

The Materials panel used to filter its rows to a picked element but write changes to the shared project material. Finish, colour and tiling now have overrides for selected IFC elements and 3D placements. Clearing the selection exposes project defaults. Editing a shared uploaded texture’s scale or rotation now copies its settings for the selected objects. Existing project mappings are preserved because they do not record which earlier edits were intended for individual objects.

On Fort Tower, changing one door frame to timber kept another frame with the same IFC finish unchanged after reloading the mapping.

## 2026-11-06 — Stable 0.2.43 promotion

The owner requested updating and publishing both Stable channels. Promoting the
current Preview development to Stable 0.2.43, including visual simulation and
activity-fitted sequences, worker actions, equipment/soil controls, editable site
reconstruction, IFC revision review, 3D-part scheduling and schedule-based resources.
The resource tracking colour correction is included. DGN import remains paused
at the owner's request and is not part of this release.

Release checks use disposable databases and packaged runtime tests; no live
projects are used as test fixtures. Publish the versioned Windows installer before
main updates the website download link. Stable and Preview keep separate data.
The 5,418-part data centre still needs further performance work when saved as
independent scene objects; this release does not claim that freeze is resolved.

Before packaging, the frontend suite passed 290 tests (2 skipped), all 11 desktop
configuration checks passed, and both web and desktop builds passed. The packaged
application smoke test also passed, including save/reopen, portable backup,
IFC revision review and promoted simulation sequences. Backend validation completed
with 1,155 tests passed, 7 skipped and 28 subtests passed after rerunning four
database-name safety guards with the required `_test` suffix. The installer was
published and the production deployment succeeded; the live website serves the
0.2.43 download link and its protected backend responds as expected.

The hosted frontend check caught an old 0.2.42 expectation in the release-page
test after the version bump. Updated it to check both the Stable version and its
exact installer link. This follow-up changes only tests and this log; the published
installer still corresponds to application source commit `4fd02c9`.

## 2026-11-06 — DGN V8 crane sample tested; solid conversion remains unresolved

Tested the owner's `G.A. Grua Metalsa - DRW.dgn` locally. It is a 97 MB
MicroStation V8 3D model in millimetres, not simply a drawing. Two open-source
readers (pycadkit and ezdgn) expose cells and curves but leave substantial records
unsupported. An isolated Aspose.CAD evaluation produced a valid 29.6 MB GLB,
but inspection found only line primitives, no triangle surfaces, and one mesh.
That output is unsuitable for the requested 3D parts workflow.

No DGN import support is claimed or added to the application. A reader with full
MicroStation geometry support still needs testing and suitable licensing. The
companion STEP export and installed SYNCHRO are possible local conversion routes,
but neither has been validated for this sample. Source files remained unchanged
and were not uploaded. Removed temporary converter packages and duplicate geometry;
retained compact findings in `outputs/dgn-probe/RESULTS.md`. No installer was built.

Lesson: a recognised CAD format or successful conversion call does not establish
geometry fidelity. Inspect output primitive types and hierarchy before connecting
a new importer to the asset library, then compare the actual model visually.

## 2026-10-31 — Data-centre schedule import corrected and database-tested

The generated P6 XML failed with HTTP 500 because its 3,872-character source-basis
note was placed in a custom text field. The installed database limits those fields
to 500 characters. Moved the full note to the campus WBS commentary and a companion
`Source_Schedule_Basis.txt`; the custom field now points to those locations. Nothing
was truncated. Revision 2 also replaces the generated XML under its previous name
to prevent accidentally retrying the broken file. The source workbook is unchanged.

Verified revision 2 through the actual P6 FastAPI route and import services against
a disposable PostgreSQL database, with only upload storage mocked. HTTP 201 and a
fresh database session confirmed 156 activities (six milestones), 45 WBS nodes plus
the project summary, 274 dependencies, 14 release constraints and 144 model IDs.
Checked every leaf date, duration and constraint, every dependency, the eight-hour
weekday calendar, the complete saved notes and the separate non-master variant.
The activities, relationships and calendars also match revision 1 exactly.

This is an import-file correction; no application reinstall is needed and no live
project was changed. File parsing alone is insufficient validation for generated
imports: persist them through the real importer to catch database field limits.

## 2026-10-31 — Original revision 08 data centre prepared for import

Used `Data_Centre_Construction_Simulator_v8.blend`, explicitly excluding the
owner's separate copy. Exported the completed Exterior view at frame 1177 with
Current Frame enabled. Retained 5,418 named construction parts, their unique
component IDs and available area/system/activity metadata. Excluded presentation
cameras, lights, backdrop and offsite title. The source file remains unchanged.

The single 192 MB GLB contains 55 materials and 26 embedded baked finish maps
(18 colour, eight normal). These shared swatches approximate Blender procedural
finishes in a portable form. It is a static completed model for scheduling in
Prosota, not an export of the Blender construction animation. A component CSV,
rendered preview and import instructions accompany it.

Validation used Prosota's actual importer and part tools in hidden Electron:
all 5,418 parts survived splitting, JSON recipe serialization and rebuilding,
with matching bounds, 17,076 mesh primitives and material counts. All source IDs
and the four data halls were checked. The approximately 10.3 million triangles
remain a meaningful rendering cost. The verification fixture now accepts an
ArrayBuffer as well as base64, avoiding a large base64 IPC allocation; this is a
test harness improvement, not evidence of a production import defect.

## 2026-10-31 — Large assemblies remain independent site objects (Preview.21)

The corrected data-centre export contains 3,447 construction parts. Saving it as
independent objects exposed an older 200-object restriction in both import/extract
screens and the scene API. Removed that fixed object-count cap while retaining
reference validation, locks, revision conflicts and the separate generated-array
and fence limits. Parts keep their identity, placement and source mesh selectors.

Large splits now update only the relevant ancestors rather than repeatedly
updating the entire assembly. Mesh-only extraction skips cloning child meshes.
The save API caches shared asset/path/activity/zone lookups for one request, and
checks locked removals against a single ID set.

Validation: ten focused frontend tests and 19 backend tests (plus ten subtests)
passed. The real data-centre GLB was split and rebuilt through Prosota's importer:
all 3,447 parts retained matching bounds, mesh and material counts. The geometry
still shares source buffers. API tests saved, reloaded and edited 3,447 parts,
generated schedule links for sampled parts, and retained existing conflict,
lock and invalid-asset checks. Shared asset validation needed one database lookup.
The rebuilt desktop backend also passed the packaged smoke suite: all 3,447 part
selectors, transforms and sampled schedule links survived portable backup and
restore into a fresh database. Existing rig, worker, path, Simulator and IFC
checks passed alongside the large-assembly check.
Built the local Preview.21 installer and verified its version/channel, bundled
backend fingerprint and SHA-256 manifest. No web release or automatic installation.

## 2026-10-31 — Data-centre GLB import and empty export detection (Preview.20)

The owner's data-centre GLB folder contained 2,468 files, but 2,463 were empty
132-byte scenes with no mesh data. The five remaining files contained ground and
presentation labels, including a 2 km backdrop that dwarfed the campus preview.
The Blender source retained the complete campus. Its construction visibility
depends on the frame; the installed glTF exporter resets to frame zero unless
Current Frame is enabled. This explains the observed export failure, although the
original export settings were not recorded.

Re-exported the completed Exterior view at frame 1177 to a separate GLB, preserving
3,447 named objects and their construction metadata. Excluded the presentation
backdrop and offsite labels, retaining the roof labels and campus geometry. Baked
shared procedural finish swatches into 18 colour maps and eight normal maps so
grass, asphalt, soil and concrete no longer export as white surfaces. These are
portable approximations of Blender's procedural shaders. The result is a static
completed model for part selection/scheduling, not the Blender construction movie.
The original Blender file and individual exports were not changed.

Prosota now checks each GLB/glTF's exported scene before conversion or upload and
stops a mixed batch containing empty model files rather than silently accepting an
incomplete assembly. The message identifies examples and explains Current Frame
and visibility filters. FBX/OBJ geometry is checked after loading as well.

Validation: 13 focused frontend tests passed and the desktop UI build passed. A
hidden Electron test used Prosota's actual importer, asset parser and part tools:
all 3,447 parts and metadata survived, with 37 materials, 26 embedded textures and
campus bounds of about 242 x 162 x 13.5 m. Visually checked the rendered campus.
The GLB is 78.4 MiB and contains about 5.45 million rendered triangles, so scene
performance still depends on hardware and the visible part count.

Built the 269.6 MiB Preview.20 installer and verified its SHA-256, packaged version,
Preview channel, import guard, settings pages and backend source fingerprint.
Delivered locally with the corrected model; no automatic installation or publishing.

## 2026-10-31 — Large 3D asset dimensions (Preview.19)

The Asset library's repeated “less than or equal to 1000” import error came from
dimension validation, not the number of objects. Removed the arbitrary 1,000 m
width/depth and 500 m height caps from asset publication and site scene recipes.
Replacement assets now use the same positive, finite dimension rules, so a model
does not import successfully only to fail when placed, replaced or saved. Original
scale is retained. Upload size and generated geometry count limits remain separate.

Validation: six isolated API/schema tests passed, including large dimensions through
publication, inventory, placement, replacement and reload, plus rejection of zero,
negative and non-finite dimensions. Fourteen site scene geometry tests also passed.
The packaged backend also passed large-asset import, placement and reload, along
with the existing desktop smoke workflow. Built the 269.6 MB Preview.19 installer;
verified its SHA-256, packaged version/channel, UI files and backend fingerprint.
Delivered locally for testing; no production publish or automatic installation.

## 2026-10-31 — Working sequences fitted to parent activities (Preview.18)

The owner confirmed the visual worker method works, but needs the whole connected
sequence available outside Simulator, exportable and fitted to the parent activity.
Added a saved working sequence per schedule period, with Detailed sequence / Simple
4D switching. Promotion maps each activity's complete event span proportionally
onto its scheduled start/finish, preserving step order and relative durations and
gaps. A single step fills the window; multiple steps share it. Original programme
dates, operational results, costs and productivity assumptions are unchanged.
This is elapsed-window visual fitting, not a recalculation of working calendars.

Promotion checks source freshness, live-period protection and optimistic revisions.
It rejects fitted worker/tool or handled-element overlaps and reversed completed
predecessor ordering across parents. Source changes disable stale detailed playback
until rerun and promoted again. Replacement is explicit and saved scenarios remain.
Workers now disappear at the end of their entire method and return correctly when
seeking backwards. Exiting or selecting Simple 4D restores ordinary scene playback.

Results now show activity-grouped steps and phases. Combined video export samples
the full event range using the current camera and Capture settings; export from
the working banner uses fitted parent timing, while Results uses the original run.
Offline export waits for playback bindings and restores the playhead on completion,
failure or cancellation. This delivery exports video, not baked animation GLB/FBX.

Validation: six direct parent-fitting cases, eight isolated Simulator API tests,
11 focused frontend tests and TypeScript passed. The actual male/female worker and
jackhammer fixture passed fitting, reuse, retiming, persistence, calendar pauses,
shared-tool handoff, before/after visibility, reverse seeking and restoration.
A full-viewport hidden Electron test passed promotion/replacement, refresh/remount,
Simple/Detailed switching, stale guards and a decoded two-second WebM with changing
frames and restored playhead. The packaged backend smoke test passed promotion,
parent fitting and portable backup/reopen persistence for the working sequence.
Built the 269.6 MB Preview.18 Windows installer; verified its SHA-256 against the
release manifest, packaged UI, application version/channel and backend source
fingerprint. Delivered as a local installer; no automatic installation or main/web
publication was performed.


## 2026-10-30 — First event-driven visual worker method (Preview.17)

The owner wants reusable construction methods whose calculated events visibly
play out in the scene, using existing paths rather than a new driving system.
Implemented the first method: walk to a route position, use a tool, then continue.
The same measured route and work duration produce both the solver events and
viewport motion. Changing the duration retimes departure and tool attachment.
Physical workers and tools are reserved across the method, so two methods cannot
use the same prop simultaneously. These reservations do not invent labour costs.

Added a fitting view with the actual animated worker and tool, working move/rotate
gizmos, work-motion scrubbing and saved grip coordinates. Device templates retain
motions/grip/timing but clear scene bindings on reuse. The scenario retains its
specific bindings. Save/run checks reject replaced assets and stale route geometry.
The compact Watch in 3D controls leave the scene visible and restore ordinary
project animation on exit. Programme dates still require explicit acceptance.

Validation: 16 focused frontend tests, 16 direct solver cases, eight isolated
Simulator API tests and TypeScript passed. The hidden desktop fixture uses actual
male/female worker clips and the jackhammer: translated and rotated the fitting
gizmo, saved/reloaded the grip, reused a template on a second route, retimed work,
paused for a calendar break, handed the tool between workers, sought backwards,
and restored original scene poses. The ordinary worker-action regression passed.
The existing Simulator UI regression also passed. Built the Preview.17 Windows
installer and verified its version, Preview channel and SHA-256 manifest. The
packaged backend passed the full smoke run, including method/route/grip/event
persistence through portable backup and reopen in a new database cluster.
An active work phase initially displayed the next phase's waiting reason; restrict
the waiting label to a genuine gap in execution. Fitting must also preserve the
same scale-before-up-axis transform order as the actual site object.

This is the first delivery from VISUAL_SIMULATION_PLAN.md. Fleet choreography,
spatial queues and synchronised visual scenario comparison remain planned.
The method uses an authored motion and one hand anchor, without two-hand IK,
ground-contact solving or automatic transition poses. Scenario preview is not yet
baked into scene animation export. See SIMULATOR_GUIDE.md for testing steps.

## 2026-10-30 — Mechanism audit and visual Simulator (Preview.16)

The owner found that broad part grouping and endpoint screenshots missed small
connections and, more importantly, incorrect mechanisms. Reviewed all 26 equipment
sets at rest, control extremes, quarter positions and combined poses, using
manufacturer references and close-ups. Corrected crawler upper counterweights,
forklift chain/stage ownership, drill feed stops and non-spinning swivel, loader
cylinder fittings, roller fasteners and dump-truck branding. The drill now feeds
below ground and stops before its collar/tool crosses the fixed guide/drive. Its
limited stroke is explicit; it is not a complete telescopic drilling simulation.

For minor conflicting crane ladders the owner accepted hiding during conflicting
poses. Added optional per-joint detail-visibility rules, rather than removing major
parts or pretending the ladders retract. They survive save/import, wrapper remapping,
seeking, sampling and disposal. Hidden-at-source nodes remain hidden. A Blender
visibility-driver attempt stopped transform evaluation; replaced it with a driven
empty-group Mask modifier so the hidden geometry still has correct transforms.

The Simulator had become too much like a document. Replaced the dense first view
with icon tabs, duration-method cards, numbered steps, one cycle-phase editor at a
time, resource cards and result metrics/sequence bars. Moved detailed rules into
expandable sections. Kept the existing calculation and explicit programme-acceptance
workflow. Cycle inputs start in minutes instead of displaying tiny hour fractions.

Validation: 30 focused rig/Simulator frontend tests, nine isolated equipment API
tests and TypeScript passed. All 26 model sets retain source face counts and pass
Prosota import/restoration and Blender matrix/follower checks. Ten targeted ownership
regressions, forklift travel and drill stop/depth/swivel checks pass. The actual
Simulator fixture passed phase edits and retention, save, results/playback, real-object
and multi-piece IFC restoration, plus a 580-pixel dark-theme layout without overflow.
New delivery is a matched GLB/preset/Blend collection in `2026-10-30-mechanisms-v2`.
Packaged backend smoke also passed, including detail-rule persistence and Simulator
backup/reopen. Installer SHA-256 matches the release manifest.
The installer cannot update geometry already imported into a project; tell the user
to import each revised GLB with its matching preset. See EQUIPMENT_LIBRARY.md for
sources and remaining mechanism limitations.

## 2026-10-29 — Bucket opening calibration (Preview.12)

A soil volume fitted at a tipped pose treated that pose as mouth-up. On the real
v2 wheeled excavator this reproduced a false 145.2-degree Carry warning, blocking
the guided cycle. Add an explicit Set mouth-up reference & capture Carry action.
It samples the actual articulated bucket matrix and stores its opening direction
in part-local coordinates independently of the fitted volume. The warning, guide
arrow, spill check and pour outlet share the reference. Existing volume, source
pile, capacity, dates and rig keys are retained. Older rigs retain their old
reference until explicitly recalibrated; refitting the box preserves calibration.
Changing the bucket part clears the old part's reference. Route percentage inputs
also round display noise, avoiding 99.99999999 at the endpoint.

Validation: 34 rig/cycle/soil/route tests, 7 isolated backend tests, TypeScript and
the actual panel/playback regression passed. Covered incorrect Carry rejection,
calibration without collateral edits, valid/invalid Tip, tab switching, cycle
saving/reload, both up axes, placement/scale and guide alignment. On the real v2
asset: Carry 145.2 -> 0 degrees; Tip 145.2 degrees, 0.307 cubic metres retained
then deposited, zero remaining, deterministic reload. This is a visual soil
model; the user must point the bucket mouth upward when defining its reference.

Delivery: Preview.12 packaged backend smoke passed, including persisted opening
direction. Packaged UI action and ASAR version/channel verified; installer checksum
matches the release manifest. Delivered locally for testing.

## 2026-10-29 — Equipment presets must start at the machine root

The v2 excavator preset failed with Upper_body missing even though the imported
GLB contained all 103 driven parts. Its prepared settings included parseAsset's
centering group and Scene wrapper. Importing without clips re-exports the model
under AuxScene / Prosota import, so exact wrapper matching could not resolve it.
Reproduced against Maro's saved imported asset without altering his project.

Rebased the delivered preset to Excavator_Wheels, transforming pivots and axes
into that root's coordinates. The existing preset importer can then adapt it to
each import wrapper. Updated the preparation generator to use this basis for
future deliveries. No application change or installer is needed for this repair.
Validated the original v2 and the actual imported model: nine controls, 103 joints,
210 poses with zero matrix difference, reverse keyframe replay and root placement.
Keep strict missing-part rejection; a v1 model lacks the v2 hose sections.

## 2026-10-29 — Draw paths one segment at a time

Maro needs to keep equipment routes level, lock a second axis for a straight
direction, and change these choices before each click. Added explicit X/Y/Z locks
against the last placed point, a Keep level shortcut for either project up axis,
and an amber live preview. Resolve the cursor directly against the locked plane
or axis; snapping to a building and then overwriting height moves the point away
from the cursor. Edge-on views request a slight orbit instead of guessing depth.

Curved/Straight is now Next segment, not a global rewrite. Incoming segment mode
and relative Bezier handles live in each saved point. Freeze legacy Catmull-Rom
spans exactly before extending them, so later clicks cannot reshape earlier work.
New curves blend from the incoming direction; the first two points form a line.
Existing segments can be edited individually. Dragging preserves their metadata.
The shared follower curve, site-tool recipe sampler, API, undo and portable backup
all retain this breakdown. Axis locks constrain curved handles too, preventing a
level section from inheriting vertical overshoot from its preceding slope.

Checks: 19 geometry/follower tests, 30 backend tests plus 10 subtests, 11 desktop
unit tests, and actual panel/viewport clicks in a hidden renderer passed. Source
and packaged smoke checks preserve mixed segments through backup/reopen and site
geometry generation. Preview 0.2.43-preview.11 was built and its installer checksum
verified for local testing; no Stable promotion or web publication requested.

## 2026-10-29 — Hose connections must follow both ends

Maro's close-up excavator test exposed three misassigned fittings and hoses that
detached when the stick folded or bucket curled. A hose spanning two moving parts
cannot be fixed by reassigning the entire mesh to one of them. Corrected the piston
eye cover and valve covers, then derived the eight hoses' ring topology and split
their existing faces into 18 sections per pair. Parallel hoses share transforms.
Constrained planar curves preserve section lengths, both connection positions and
their tangents, driven by the existing stick/bucket controls. No extra controls or
app update are needed. Original polygon count, materials and UVs are retained.

Revision 2 has 72 additional paired hose meshes and 103 underlying joints. Check
the fittings and connections close up across full travel, not just broad machine
poses or finite matrices. Verified all hose ends at 1,001 values per pair (maximum
position error about 0.035 mm), actual Prosota-engine renders at reported and end
poses, and matching Blender transforms. Deliver a matched revised GLB and preset;
the previous GLB cannot gain these flexible sections from a preset alone.

## 2026-10-29 — Prepare one equipment asset before batching the fleet

Maro wants to test the wheeled excavator first, then export the other machines.
Separate static meshes by mechanical ownership, not material alone: the cab had
a small detail using the bucket material, and a rocker pin retainer belonged to
the rocker rather than the bucket. Analyse connected components across UV/normal
seams without welding the delivered geometry. Preserve the source Blender file.

The excavator pilot has 30 rigid mesh groups, nine controls and 31 hinge/slide
joints. Its GLB and Prosota preset are a matched pair; the Blender copy exposes
the same controls through root custom properties. Bucket linkage and cylinder
angle/stroke responses inherit their mounting joint, preserving orientation
during upper-body slew. World-space aim followers alone can roll incorrectly.
Static assets may omit hidden piston lengths: extended the inner ends of three
rods so raising the boom does not expose gaps, retaining the original face count.
Blender FCurves coalesce very close keys, so the response-curve driver domain is
scaled while user controls remain 0–1. No addon is required.

Verified with the actual Prosota parser/rig engine, keyed playback, reverse seeking,
reset and root placement; checked the reopened Blender rig and compared poses.
The initial hidden review helper accidentally required Electron's package launcher
instead of its builtin API, causing an app.whenReady error dialog. Corrected the
helper to require('electron'); the user's source model was not involved.
Deliver the paired files for testing; do not batch the remaining fleet yet.

## 2026-10-28 — Imported assemblies need independent construction identities

Maro imported the Assembly Construction Kit's 60 GLBs and found that the equipment
assembly workflow exposed only one schedulable object. Preserve authored layout
without forcing equipment-style selection: multi-file imports now default to
independent construction parts, with one-object assembly as an explicit option.
Existing placements can extract source-file groups or individual meshes. The
immutable library asset is shared; each part has a durable source path, baked
normalisation transform, its own site ID, material instances and activity links.
Do not clone the entire kit per part or collapse its authored material slots.
Extraction is undoable and refuses animated/skinned assets or already-bound
assemblies until their whole-object links/rig/path/transform keys are removed.
Whole-object custom material overrides must also be cleared before extraction;
authored materials survive and individual overrides can then be applied.

Added reviewed schedule generation for 3D objects: choose parts, order, names,
working hours, calendar and animation; create real site links and optional FS
relationships through the existing bulk schedule service. Default drop starts
above the design position (positive displacement), moving to zero; the old
negative-direction recipe would rise from below. No IFC classification, resources
or quantities are invented from the GLBs. Resources/costs and Simulator methods
can then be developed on these ordinary activities.

Verified the actual 60 source files (210 material meshes) in a hidden renderer,
exact assembled bounds, independent playback and reverse seeking. Unit checks
cover nonuniform transforms/pivots, persisted selectors, mesh nesting and reviewed
schedule payloads. Disposable-database checks cover saved parts, generated site
links/profiles and missing/foreign references; existing IFC schedule tests pass.
The frozen backend smoke also verifies generated part links/profiles and part
descriptors through portable backup/reopening, alongside the existing workflows.
Preview 0.2.43-preview.10 is for testing; no Stable/web publication requested.

## 2026-10-28 — Operational Simulator: explicit methods before interface simplification

Maro approved implementing the larger activity-step/scenario workflow with visual
guidance, then simplifying it after hands-on testing. Real IFC/imported objects
must retain their identity, assignments and designed pose while delivered, carried,
laid down and installed; the soil pile is a separate generated-material case.

Added isolated saved multi-activity scenarios, reusable step definitions, resource
capacity/calendars/queues, cross-activity and partial releases, repeated phases,
bucket-derived loading, dated access/approval conditions, outages/productivity,
comparison, source-freshness checks and reviewable CPM impact. Running a scenario
never changes programme dates. Acceptance requires selected eligible activities,
a current result and a rationale, records its audit, and preserves actuals and
protected periods. Programme links remain in the final CPM review even when a
scenario explicitly refines a relationship. SS links release on the first step
start, not every step starting. Started-work acceptance must update the total
forecast duration as well as the remaining-hours display: existing CPM deliberately
does not schedule from remaining_duration_hours alone. Verified the proposed and
accepted finish match while the recorded start and percentage remain unchanged.

The UI has an editable excavation example (one excavator/three trucks), phase
flow, result sequence and report export. Temporary scene handling overrides the
ordinary profile while active, preserves IFC multi-piece identity, follows a rig
part without applying its import scale to the load, and restores on exit. Disable
model transform editing while previewing so transient poses cannot become saved
design transforms. Bounds for attachment anchors must use the design world pose,
not the machine/path position in the current frame.

Tests cover queueing, whole-cycle fleet reservations, partial releases, missing
access, calendar interruptions, external commitments, outages, bucket loading,
partial last loads, deterministic seeks, real multi-piece IFC handling, stale
results, reusable resource pools, actual/baseline protection and exact downstream
CPM review versus acceptance. API tests use disposable PostgreSQL; no user data.
See SIMULATOR_GUIDE.md for workflow and limits. Space is explicit capacity/access
in this release, not geometric clearance; automatic rig choreography/fleet routes
are not inferred. Preview installer only; Stable/full publishing remains paused.

Packaged Preview 0.2.43-preview.9 and verified its installer checksum, all 54 bundled
UI files, backend executable and source fingerprint against the tested build.
The packaged backend smoke check includes Simulator persistence through portable
backup/reopen. Calculation, API, scene playback and TypeScript checks passed.
Installer supplied for user testing; no automatic installation or publication.


## 2026-10-25 — Release channels must isolate data before publication

The user approved Stable at www.prosota.com and Preview at preview.prosota.com,
with separate data, under the product name Prosota Planner. Inspection found the
existing Vercel database and R2 settings shared between Production and Preview.
Do not equate a different hostname with an isolated workspace. Restricted the
existing database variable to Production and created a schema-only Neon Preview
branch without copying production records. Preview connection, storage, sign-in,
and publication are still pending. A schema-only clone also omits Alembic's
revision record; verify its source revision before stamping or migrating it.
Desktop channels use separate identities and data folders, retaining the old
Preview folder for existing projects. Keep download links disabled until the
actual installer and live deployment have been verified.

## 2026-10-25 — Distinguish saved links from the new-link form

The user saw two identical profile dropdowns under one activity and reasonably
read them as duplicate links. One edited the existing link; the other was a
profile for the next link. Label both, and hide the new-link form behind
"Link another activity" once an object is linked. Preserve selecting a profile
before creating a link. Replace the three-tab link guide with one explanation:
activity = when, profile = how; saving a recipe is separate from assigning it.
Electron regression checks verify the single initial selector, explicit new-link
form/cancel, and the existing assignment callback. TypeScript passes.
Desktop 0.2.40 installed after the user saved and closed Prosota; installer exit
0 and installed ProductVersion 0.2.40.0 verified.

## 2026-10-25 — Visual guides across seven tools

Added collapsible, local example diagrams for shape operations, path binding,
array/scatter, rig joints, material appearance, camera tracking, and activity/profile
links. Relevant tool settings select the example; example controls never write
project state. Both model and site-object paths/links are covered. These are
schematics, including material illustrations, not promises of rendered appearance.

Keep examples static until requested. Render examples only while expanded,
allow only one guide animation at a time, cancel on close, and respect reduced
motion. Explain current limits honestly: embedded clip pacing differs from rigid
rig keyframes; wheel rigs are not automatically driven by path distance.

Validation: TypeScript and production UI build pass. Isolated Electron checks cover
all seven topics and example choices, setting synchronisation, idle rendering,
exclusive playback and cancellation. Reviewed the rendered guide layout. No
changes to IFC import, selection, geometry or animation evaluators in this update.
Desktop 0.2.39 packaged and installed successfully (installer exit 0; installed
ProductVersion 0.2.39.0 verified) after the user closed Prosota.

## 2026-10-24 — Recover the established publishing route before asking

I incorrectly treated a signed-out GitHub CLI and absent Vercel CLI link as missing
publishing access. This checkout already uses Windows Git Credential Manager;
`git push --dry-run origin main` succeeded. Check the actual Git publishing path
first. The public homepage now has a desktop preview invitation locally; its
versioned installer release must be available before publishing that link.

Access-request emails now preserve the saved approval request when SMTP fails,
record successful delivery, and expose pending email status/retry in Access
Manager. Five mocked delivery tests pass. Gmail production credentials and real
inbox verification remain outstanding. See WEB_RELEASE_AND_EMAIL.md.

Both loader copies are saved in Sample and desktop 0.2.35 is installed. The rig
definition is prepared, but attaching/saving it to the placed copy and verifying
the controls in the updated app remain unfinished while the game is using focus.
Do not confuse an imported file named "rigged-copy" with a verified saved rig.

## 2026-10-16 — Explicit IFC export dialog theme colours

The earlier dark-mode utility classes were confirmed in the public deployed bundle, but the user still saw dark foregrounds. The export dialog now reads the selected app theme and sets explicit foreground, muted text, field surfaces and native control colour scheme. Rendered the actual component with production CSS in Edge: headings, labels, input, select and Close resolve to #E6EDF7 in dark mode and #1F2937 in light mode. Visually checked both themes; frontend production build passed. Export behaviour is unchanged.


## 2026-10-16 — Power BI dashboard readability and time-based plans

Replaced clipped schedule names with wrapped labels, searchable activities, timeline zoom, expanded viewing and milestone markers. Added editable playback date and speed. Resource and cost panels now use monthly/weekly budget charts with selection filtering and collapsible detail tables. Budget phasing is explicitly estimated over elapsed activity time; exported PV/EV/AC remain snapshots rather than invented historical series. Fixed explicit resource-hours reading (planned_hours) and excluded material quantities from hours. No production export semantics changed.

Verified seven unit tests including conservation of phased totals, milestone boundaries, missing values and long schedules; Edge checks cover long names, search, expand, zoom, charts, hours, baseline/profile playback and host bindings. The full clinic still loads 3,664 elements/links, 69 activities and 102 assignments without warnings.


## 2026-10-16 — Power BI IFC/4D preview

Added an independent `prosotaPowerBI` custom visual following the approved dashboard: IFC viewer, linked schedule and activity detail, financial KPIs, resource assignment budgets, and optional baseline snapshot comparison. It bundles the actual Prosota timeline engine. Moved its default recipe to the existing pure defaults module and re-exported it without changing the app's recipe. Power BI field binding deduplicates task totals, preserves matching imported recipes and rejects conflicting or truncated data. Baseline comparison evaluates separate snapshots at one date and matches tasks by ID/code.

Full-model testing caught web-ifc truncating long JSON text properties: reading the complete STEP text restored all 3,664 clinic links. Verification includes 3,664 geometry elements, 69 non-summary activities, 102 resource assignments, generated baseline/animation fixtures, unit checks, a mock Power BI host and successful package/lint/type checks. The native Power BI Desktop/Service host remains unverified. Local IFC files are session-only; period utilisation/history and model persistence require further integration. The supplied README distinguishes these limits from implemented functionality; risk/ICD remain planned. No Synchro/Bonsai export semantics were changed.

## 2026-10-16 — IFC dialog dark-mode contrast

The IFC dialogs referenced a nonexistent `prosota-text` colour token, leaving dark text on the dark panel. Switched to the existing `prosota-paper` foreground, added muted copy and readable warning/error colours, and gave export inputs/selects explicit dark surfaces and text. Export behaviour is unchanged.

## 2026-10-16 — Keep Scheduling's Gantt visible after resizing

A saved activity-table width was capped against the browser window only at mount. The actual schedule panel can be narrower because of the sidebar, embedding or later resizing, reducing the Gantt to zero width. Reproduced that state in a browser fixture. The split now observes its own container and reserves timeline space, including the divider; grouped and ungrouped layouts use the same rule. Invalid saved widths recover to the default. User width preferences are retained when the panel temporarily shrinks.

Validation: three width regression tests, frontend production build, and a browser check reproducing the old zero-width pane then verifying the corrected pane, container resize, grouped remount and deep scrolling without browser errors. Fixture: `frontend/tests/gantt-pane-smoke.html` (add `?old` to reproduce the prior behaviour). Power BI implementation remains paused and is not part of this change.

## 2026-10-15 — Verify Synchro appearance import in the receiving application

Synchro ignores its typed IFC appearance properties unless “Use InPro profile for IFC integration” is enabled. With that preference enabled in the isolated test instance, production-exporter output created native Install/Remove profiles with the exact green/red active colours and retained the model assignments. Added those typed properties only to Synchro mode and documented the required setting in the export dialog. Standard Bonsai output is unchanged; all 17 IFC tests (including both clinic fixtures) and the frontend build passed. Fade curves, movement and mixed per-element profiles are not claimed as supported by this task-level mapping. Native human/equipment allocation remains unresolved: even the minimal two-resource IFC fails at resource creation with InPro enabled. Do not confuse imported model resources or retained resource properties with native labour/equipment allocations.

## 2026-10-14 — Export animation colours as IFC4 task types

The integrated exporter hardcoded every task to NOTDEFINED and did not fetch saved animation profiles. It now maps explicit green start colours to CONSTRUCTION and red to DEMOLITION, leaving uncoloured defaults unchanged as requested. Element overrides win over activity profiles; conflicting types within one task produce a warning instead of an arbitrary classification. Full profile settings are also retained as properties. IFC2X3 cannot carry a native task predefined type. All 16 export tests passed with both clinic fixtures, and the frontend production build passed. This does not resolve native Synchro labour allocations or custom Synchro appearance profiles.

The story of what happened, session by session — decisions made, why, and
what was learned along the way. Written for learning purposes, so the
reasoning behind the code is still readable long after the code itself has
moved on. Companion to `docs/COMMANDS_GLOSSARY.md` (the tools used) and
`PROJECT_STATE.md`/`ARCHITECTURE.md` (the technical reference).

This file didn't exist before today even though it's been referenced as a
companion doc — starting it now rather than trying to reconstruct every
past session from git history.

---

## 2026-10-14 — Restore the proven Synchro model links

Compared the working 5 October exporter (`69d6176`) with `19bd0ae`. The latter
changed model links from process inputs to product outputs for Bonsai playback.
The subsequent Synchro compatibility option avoided a resource import error
but did not restore these links. A successful geometry/schedule import was not
proof that assignments worked. Restored the original process links only for
Synchro; standard IFC keeps Bonsai outputs and both retain the wall fixes.
A clean Synchro import now created 3,664 model assignments, visible with their
tasks in Resource Usage. All 15 IFC tests passed, including clinic fixtures.
Native labour/equipment allocations and custom appearance profiles remain
unresolved; do not describe the whole interoperability workflow as fixed.

## 2026-10-13 — IFC wall contexts and scientific notation

The clinic's source IFCs put wall axes and solid bodies in the same geometric
context. Bonsai's context-based import could select axes, producing empty wall
meshes even from the originals. Giving Body, Axis and Box separate subcontexts
restored all 1,106 exported wall meshes in an isolated Bonsai import with its
default settings. No wall geometry was replaced; all 1,080 architectural wall
volumes still matched the source in independent IfcOpenShell checks.

The exporter also emitted integer mantissas such as `1E-09`, which Synchro
rejected. These now become `1.E-09`; quoted text and comments are preserved.
Direct Synchro testing confirmed those lexical errors disappeared, but a
separate resource import error remains at Excavation Crew. Changing its class
or supplying optional quantity/consumption fields did not resolve it, so those
experimental changes were not added to the exporter. Validation: 14 exporter
tests, including real clinic fixtures, and the production frontend build passed.

## 2026-07-10 — 4D module: AO/camera/video, then a Blender detour and back

**What got built:** finished the batch of 4D viewer features Maro asked
for in one go — ambient occlusion (a lighting effect that shades corners
and crevices realistically, using a small add-on library called N8AO),
still-image capture (a "Capture" button that saves exactly what's on
screen as a PNG), saved camera viewpoints (bookmark an angle, click to
jump back — like Blender's own numbered views), and video export (a
"Export Video" button that records an 8-second .webm of the schedule
playing out from start to finish).

**A real bug got fixed along the way**: keyframe-based animations were
"locking the model in place" — editing something by hand and having it
snap right back. Root cause: the code was re-applying every keyframe's
position every single frame, permanently overwriting any manual tweak.
Fixed by only re-applying when the timeline's actual date changes,
matching how Blender's own animation system behaves (keyframes are only
re-evaluated when the current frame changes, not continuously).

**Video export took a detour.** The original research pointed at an npm
package called `r3f-video-recorder` as the way to record video straight
out of the 3D view. When it actually came time to install it, it turned
out not to exist on the npm registry at all — a lesson that "the research
said X" isn't the same as "X exists," and needs checking before being
relied on. The eventual fix used something already built into every
modern browser instead: `canvas.captureStream()` turns the 3D viewport
into a live video feed, and `MediaRecorder` (also built-in) encodes that
feed straight to a downloadable file — no new package needed at all.

**The bigger detour: a Blender pivot, tried and reverted the same day.**
Partway through, Maro floated a much bigger idea: instead of hand-building
a 3D/animation engine inside the browser, why not build a Blender addon
and let Blender's own mature 3D/camera/animation/rendering tools do that
work instead? This actually matched the product's own stated plan for the
4D module ("not a separate animation/graphics engine") — the browser
build had drifted into exactly the kind of scope the plan warned against.

A separate repo (`Prosota-Blender`) got built out fairly far in one
sitting: a fully offline scheduling engine (no server, no login — just a
small database file sitting next to the Blender project), a panel for
adding/editing activities and linking them together, a Gantt chart drawn
right in the 3D view, and a way to assign resources to tasks. Several real
bugs got caught by actually testing each piece in a real Blender session
before moving on — most notably, an early attempt to build Blender's
"workspace" layout (like adding a new tab such as "Layout" or "Animation")
turned out to be something Blender's scripting API flatly doesn't allow
from inside another action — it only works when triggered directly by a
person clicking something. That's not a bug to work around; it's a hard
boundary of the tool.

After trying it hands-on, the verdict was that Blender's own 2D interface
(the panels and lists used for things like the activity list) is built for
tweaking a 3D model's settings, not for a polished scheduling grid — and no
amount of extra work closes that gap. Since the scheduling/resourcing
screens are the commercially important part of the product, and Blender
also means asking every user to install a separate application, the
decision was to go back to the browser version and make that work well,
rather than split effort across two products.

**What this means for next time**: the `Prosota-Blender` repo still
exists on GitHub but isn't being actively developed. The lesson that
carries forward either way: Blender's real strengths (3D viewport,
camera tools, native animation, rendering) are still exactly what a
"linked 3D schedule" feature needs — the open question, if this ever comes
back up, is whether there's a middle path (browser for building the
schedule, an optional Blender export for the polished 3D/animation side)
rather than an all-or-nothing choice.

**Back in the browser, a real animation bug turned up almost immediately**:
Maro linked one IFC object to two different activities — a "fall down"
profile on the first, a "go back up" profile on a second, later activity —
and only the second animation ever played; the first was silently ignored.
The cause: the code that resolves "which activity/profile animates this
object" only ever kept *one* answer per object, so linking a second
activity to the same object just overwrote the first one's animation
instead of adding to it. Fixed by keeping every link an object has and,
at any given moment in the timeline, picking whichever linked activity is
chronologically current — so the object now falls during the first
activity, holds that fallen position afterward, then rises during the
second. A useful general lesson: whenever "the same thing can be linked to
more than one thing," check whether the code actually expected that, or
quietly assumed one-to-one and will just clobber itself the moment it
isn't.

**Then a genuinely new feature: Collections**, Blender-style — create and
nest named groups, freely add IFC sub-elements or whole 3D objects to
them regardless of where they sit in the model's own import hierarchy
(Maro's example: gather every door on a building, scattered across many
different branches of the hierarchy, into one "Doors" group), then
select/hide/isolate by group. Planned properly first (a written plan,
reviewed against the actual code before writing any of it) since it
touches a lot of the viewport's existing selection/visibility machinery.
Built in six small stages, each checked before moving to the next: the
database tables, a working list/tree panel with no connection to the 3D
view yet, "add whatever's currently selected to a group," hiding one
element without hiding its whole model (something the app couldn't do at
all before), select/hide/isolate for a whole group (including nested
sub-groups), and finally two fast ways to build a big selection in the
first place — click an element *type* (e.g. "every door") or click a
building *storey* to select everything on it.

Two mistakes worth remembering because they're easy to make again:
- A brand new file imported another file "the normal way" instead of the
  lazy/on-demand way the rest of that area already uses for something
  large and rarely needed (the IFC-reading library) — it worked, `tsc`
  found nothing wrong, but the app's downloaded size roughly doubled
  because that large library got bundled into the very first thing every
  visitor downloads instead of loading only when someone actually opens
  an IFC file. Type-checking a file is not the same as checking what it
  costs to load — that only showed up in the build's own size report.
- Some retry/rename/delete logic that repeats itself down a tree of
  nested groups was accidentally hard-wired to always act on the *topmost*
  group instead of whichever one was actually clicked, the moment there
  was more than one level of nesting. Caught by reading it back over
  before it shipped, not by a user report — worth the extra look whenever
  a UI component recurses into copies of itself.

**"Select by Storey" got built twice.** The first version put a small
button directly on each storey's own row inside the existing spatial-
structure tree — technically it worked, but a tiny grey text link buried
inside a tree that starts collapsed is a genuinely bad way to expose a
feature: Maro couldn't find it, and even after fixing *why* it was hidden
(the tree wasn't expanding far enough down by default), it still didn't
read as a real, clickable control. Rebuilt as a plain list of properly-
styled buttons instead, sitting on its own, not nested in anything —
matching the "Select by Type" list that already worked and that nobody
had complained about. The lesson: when a first attempt at a UI affordance
gets "I don't see it" / "not working" twice in a row, the fix usually
isn't a smaller tweak to the same idea — it's worth stepping back and
copying whatever similar thing in the app is already known to work,
rather than iterating on the same buried approach a third time.

**Then a real bug, found by actually reading the code, not guessing**:
"when i isolate then box select, it doesnt work." Box-select decides
whether an object falls inside the dragged rectangle by checking one
point — the center of that object's bounding box. That bounding-box
calculation didn't know or care whether individual pieces of the object
were currently hidden (which is exactly what "isolate one small part of a
large model" does) — so once most of a big model was hidden by isolating
one small piece, the "center point" being tested was still the center of
the *entire original object*, often far outside whatever tiny bit was
actually still visible on screen. A box drawn around what you can
actually see could never contain a center point sitting somewhere
invisible. Fixed by only measuring the parts that are actually visible
right now. Verified with a small standalone script using the real 3D
library before shipping it, not just by reasoning about it on paper —
confirmed the old math really did land far from the visible content, and
the fix landed exactly on it.

**Then the big one**: "when i refresh all my hard work is gone regarding
4d, are you playing with me???" This deserved a real, evidence-based
answer, not reassurance. Checked every piece of 4D state one by one
against the actual code, and found something genuinely serious: moving,
rotating, or resizing an imported model or one of its individual parts —
via the drag handles or the numeric fields — had never been saved
anywhere, this entire session. Not a bug that crept in; it was simply
never built, alongside a dozen other things that *were* correctly saved.
Every bit of careful manual positioning (lining up separate imported
models against each other, especially) vanished the instant the page
reloaded, because nothing ever told it to remember.

While chasing that, a second, related discovery: the same building model
had been re-imported five separate times over one day, each time
uploading a fresh ~15MB copy, because reloading the page wasn't reliably
bringing the model back — so the natural thing to do was just import it
again. Reading the code alone wouldn't have shown this; querying the real
database directly did, and it made the actual scale of the problem
obvious in a way no amount of code-reading would have (five copies, one
name, spread across twelve hours — a pattern, not a fluke). Cleaned up
the four stale copies, then fixed *why* it kept happening: re-importing a
file with the same name now replaces whatever was there before instead
of quietly piling up another copy next to it.

Both fixes shipped the same way as everything else this session — a real
database table for the positioning data, endpoints to save and reload it,
and it actually loads back into place the next time the model opens. The
lesson underneath all of this: when someone says "my work is gone,"
checking the code that's *supposed* to save something isn't enough —
checking the actual data (what's really sitting in the database, right
now) is what turns "I think this should work" into "here's exactly what
went wrong and why."

## 2026-07-11 — Chasing "the model itself never saved," and the real culprit was login, not upload

The fixes above turned out not to be the end of it: "refreshing still
loses it," then a screenshot proving something worse — an imported,
manually-positioned model gone entirely after refresh, not just its
position. Directly querying the database (the same technique that found
the duplicate imports the day before) showed zero rows anywhere for that
model: the upload had never reached the server at all. But testing the
upload itself — the server-side code that receives a file, and the full
real HTTP request path a browser would actually send, both with a file the
same size as the real one — worked perfectly every time. A dead end,
seemingly: the piece that was failing couldn't be reproduced by anything
available in this environment (no access to the browser doing the actual
uploading).

Two things got fixed instead of stalling on that dead end. First, a real
and immediately useful bug: the upload function caught its own failures
but only printed them to a developer console nobody was looking at —
completely invisible in the actual app. Fixed so a failed save now shows
up as a real on-screen message, with whatever specific reason the server
gave.

Second, and more important: re-reading how login actually works turned up
a second, independent explanation that fits the symptoms exactly. Staying
logged in to a modern web app depends on periodically fetching a fresh
short-lived login token behind the scenes, without interrupting anyone.
This app was doing that the "old" way — a hidden, invisible mini
login-check loaded from the login provider's own website, running inside
this app's page. Browsers have spent the last few years deliberately
breaking exactly that trick (Safari led the way; Chrome and Firefox have
been following) as an anti-tracking measure, because it's indistinguishable
from the same technique used to secretly follow people across sites. When
it fails, this app already had a deliberate design decision (from an
earlier fix, 2026-07-05) to let the request go out anyway rather than
freeze the app — the server correctly refuses it, and until the first fix
above, that refusal vanished into the same invisible developer console.
That earlier, smaller bug ("I don't see my other projects") was very
likely the exact same underlying cause showing up somewhere lower-stakes
first.

The proper fix is the modern replacement for that whole mechanism: a
longer-lived "refresh token," stored so it survives a page reload, that
gets renewed with a normal, direct request straight to the login
provider — no hidden iframe, nothing for a browser's tracking protection
to ever block. This is the login provider's own recommended standard
setup for exactly this kind of app, not a workaround. It does mean the
login token now lives in a slightly more exposed spot in the browser
(`localStorage` instead of memory-only) — a real, deliberate trade-off,
made because silently losing people's work is the worse of the two risks
here. One thing this fix can't do by itself: it depends on a setting
("Refresh Token Rotation") on the login provider's own dashboard being
switched on for this app, which is configuration outside this codebase —
worth a quick check if logins ever start behaving oddly after this.

The broader lesson: when every direct test of "the thing that's supposed
to be failing" keeps succeeding, that's real evidence the failure is
somewhere else entirely — worth stepping back to what surrounds the
suspected feature (here, "how does this browser tab prove who's logged in,
minutes or hours after the login page closed?") rather than re-testing the
same component a third and fourth way.

## 2026-07-11 — Selecting "just the columns on this floor" needed two features wired together, not one

A working "select every element on this storey" button already existed —
but Maro's actual ask, side-by-side screenshots of Blender/Bonsai's own IFC
panel against this app's, was narrower: pick a level, *then* pick one
element type within it (the columns, say), then isolate just those. Bonsai
does this with two connected pieces — a "Spatial Decomposition" list of
storeys (each with its own height) that sets an active scope, and a
Class > Type > Occurrence count list that recalculates against whatever's
currently in scope. This app had the storey list and the type-count list
as two separate, unconnected features: the type counts were always
computed over the *whole model*, with no way to narrow them to one floor
first.

The fix wasn't new selection logic — Isolate already snapshots "whatever's
currently selected" regardless of how that selection was built, so once
the type list could hand back the right expressIDs, the existing Select →
Isolate flow worked unchanged. The actual gap was a missing grouping step:
walking a storey's already-fetched leaf elements and tallying them by
type client-side (`groupExpressIdsByType`), the same per-element type
lookup the codebase already had for one element at a time, just run over
a set instead of one id. Picking a storey now recomputes that grouping and
swaps what the type list shows and what clicking a type row selects;
clearing the scope goes back to the original whole-model counts unchanged.

One piece deliberately left undone: Bonsai's storey list shows real
heights ("-38' - 8 219/32""), feet-inches converted from the model's own
declared units. This app shows each storey's raw Elevation number as
stored in the file, unconverted — reading which unit a real IFC file
declares (`IfcUnitAssignment`) wasn't something that could be verified
against an actual sample file in this environment (none was available
locally, and this project has a standing rule — learned the hard way with
web-ifc's own vertex-data shape — that a web-ifc property shape doesn't
get trusted from docs alone, only from testing it against a real file). A
wrong unit label would be worse than an unlabelled raw number.

## 2026-07-11 (later same day) — A real sample file turned up a second, unrelated bug the first round never caught

Maro supplied the actual file from the Bonsai screenshots
(`2018_Hospital_Structural.ifc`) with "do your checks" — the missing piece
from the entry above. Loading it through a plain Node script (web-ifc has a
`web-ifc-api-node.js` build made exactly for this, no browser needed) found
something the whole storey feature had been silently broken by: the code
was checking a tree node's type against `'IFCBUILDINGSTOREY'` (all caps),
but web-ifc's own `getSpatialStructure` actually returns `'IfcBuildingStorey'`
(PascalCase) for every real file — only the tree's own *root* node comes
back all-caps (`'IFCPROJECT'`), an inconsistency inside web-ifc itself, not
a formatting choice either side of this codebase made. That one string
mismatch meant "Select by Storey" — and everything about to be built on top
of it — had matched zero storeys against every real file, always. No
smoke test the previous round had reason to write would have caught it,
because none of them touched a real spatial tree; this is exactly why the
project's own rule is to verify a web-ifc shape against a real file, not
just get the code compiling against a synthetic one.

With the fix in and the real file loaded, the type-by-storey breakdown
came back an exact match against Bonsai's own numbers for the same file —
129 columns, 594 slabs, 28 walls, 4 railings, 3 grids on Level 1, 249
columns model-wide — real, independent confirmation the new scoping logic
was doing the right thing, not just "compiles and looks plausible."

That same real file also settled the elevation-unit question the previous
entry had to leave open: its `IFCPROJECT.UnitsInContext` declares
`LENGTHUNIT` as an `IfcConversionBasedUnit` named "FOOT" with a
`ConversionFactor` of 0.3048 — confirming the raw Elevation numbers really
were the project's own feet, not an arbitrary scale. Storey heights now
render as real feet-inches, and — per Maro's follow-up ask, "add a unit
conversion toggle for people who prefer metric" — with an Auto/ft/m
override so a metric-preferring viewer isn't stuck with whatever unit the
file's own author happened to use, or vice versa.

## 2026-07-11 (same day) — Rewiring one preference across two panels that don't know about each other, and a selection highlight that was technically working

Two follow-ups after the units fix landed. First, "rewire units" — the same
Auto/ft/m toggle needed to reach TransformPanel's Location X/Y/Z fields
too, not just IfcDataPanel's read-only storey list. That surfaced a second,
smaller mislabelling bug on the way: those fields have always shown a
hardcoded "m" suffix, but for an IFC import the actual numbers sitting in
`object.position` are in the file's own native unit (feet, for this file) —
web-ifc doesn't normalize geometry to metres on load, same as the Elevation
attribute. The fields were quietly showing feet labelled as metres the
entire time. Fixing this meant lifting the unit preference out of
IfcDataPanel (which had been the only owner) up into FourD.tsx, since
TransformPanel lives under an entirely separate panel (PropertiesPanel)
that IfcDataPanel has no connection to — two independent
localStorage-backed copies of the same preference would only agree after a
full remount, not live. One IFC-model-loading detail made the Location
fields safe to convert with no extra care needed: keyframing (which stores
whatever number a field displays at the moment it's keyed) is already
disabled entirely for IFC selections — only plain mesh imports support it,
and mesh imports have no declared IFC unit to convert *from* in the first
place — so the two features provably never overlap, and no stored
keyframe data could ever end up unit-inconsistent from this change.

Second: "you can barely tell i've selected 7 elements" — selection was
implemented as a pure *additive* emissive glow (a colour added on top of
whatever the surface already renders), at an intensity (0.35–0.5) that
mostly washes out against a bright, near-white shaded model, and is nearly
invisible on thin elements like IfcGrid lines that have almost no screen
area to glow from regardless of intensity. The fix wasn't just turning the
glow up (though intensity did roughly double) — it also blends the
surface's actual base colour toward the selection tint (a 0.5–0.6 lerp), so
a selected element's own colour visibly shifts, not just an added glow on
top of it. The combination reads as a real highlight even on something
small or thin, the way "selected" looks unmistakable in Blender/Bonsai's
own orange outline.

## 2026-07-11 (still same day) — Stronger highlight, still invisible: two different "selected" meanings were sharing one colour

The intensity fix above turned out to only be half the bug. Maro selected
"Level 3" then "IfcSlab" (3 elements, via the new storey-scoped Select by
Type) and reported: the *object* looked highlighted, but not the 3 actual
elements — with a screenshot of a working single-element pick right next
to it for comparison (strong blue-lavender tint, clearly visible) proving
the highlight mechanism itself wasn't broken.

Checked the real IDs against the real file first, in case this was another
expressID-mismatch bug like the storey one earlier today — it wasn't:
`LoadAllGeometry`'s own flatMesh.expressID values matched the spatial
tree's leaf IDs exactly for all 3 slabs, confirmed via the same Node
script. The actual bug was a colour-tier collision: the viewport's
highlight logic had `isExpressAlsoSelected` (one of several *specifically*
picked elements) and `isObjectSelected` (this mesh's whole model merely
*contains* a selection somewhere) mapped to the exact same amber
treatment. Picking specific elements always also marks their owning object
selected (both select handlers call setSelectedObjectIds), so on a real
multi-select those two conditions are true *together* — every other mesh
in the same building got the identical amber wash as the 3 actually-picked
slabs, so the 3 slabs never stood out from the few hundred other elements
sharing that same object. Split into three real tiers instead of two:
every *specifically* selected element (primary or not) now gets the same
strong blue as a single pick; only a mesh that's selected purely by
belonging to a selected object (no specific pick) gets a much fainter
amber, so it reads as background context rather than competing with the
actual selection.

## 2026-07-11 (still same day) — A texture applied to a concrete slab, and got a flat grey square back

Maro applied a concrete image as a material's Base Color on some slabs and
got back plain flat grey — asked whether it was a render-mode setting or
something to actually fix. It wasn't render mode: `ifcModel.ts`'s own
geometry loader builds a `position` and a `normal` buffer attribute per
vertex from web-ifc's interleaved vertex data, and never a `uv` one — IFC
geometry has *no* texture-coordinate data to carry in the first place
(unlike GLTF/OBJ/FBX, which bring their own UVs from whatever authored
them). Without a `uv` attribute, three.js's `MeshStandardMaterial` has
nothing to sample a `map` texture against, so it silently drops back to a
flat, single colour — this is true of *every* IFC import, not something
that varies by file or setting.

Fixed with box-projected UVs generated once at import time: per vertex,
pick whichever axis that vertex's own normal points most toward, then use
the vertex's *local* position's other two components as U/V — the standard
technique for CAD/BREP geometry with no native UV unwrap, and exactly
right (no seams) for the flat, axis-aligned faces most structural BIM
elements are made of. Verified against the real hospital file before
trusting it: pulled one real Level 3 slab's actual geometry through the
same Node script used earlier today, and its UV range came out identical
to its real X/Y footprint (332.59 × 289.40, matching its own position
range to two decimals) — not degenerate, not flipped, genuinely tracking
the element's real size. A second, smaller bug rode along: uploaded
textures never had `wrapS`/`wrapT` set to `RepeatWrapping`, so even a
GLTF/OBJ/FBX import with its own real UVs would stretch one texture image
across an entire surface as a single non-tiling smear rather than
repeating it — fixed the same pass. A live "Tile Size" field was added to
the Material/Texture panel (real model units, respecting the Auto/ft/m
toggle from earlier today) so the actual visual tiling density is a choice
made in the UI, not a guess baked into the geometry.

One thing worth remembering for next time this comes up: a *curved* face
(this file has some curved curtain-wall panels) can show a visible seam
where the box-projection's dominant axis flips between neighbouring
triangles — true triplanar blending in a custom shader would avoid that,
but wasn't built here since it hadn't actually been reported as a problem
yet. Also, this only takes effect on a *fresh* import — a model already
loaded in a running browser tab was built with the old geometry (no UVs),
so seeing this fix requires re-importing the file, not just refreshing
(though a hard refresh does re-parse the raw IFC bytes from scratch via
the same restore-on-reload path, so that alone is enough too).

## 2026-07-11 (still same day) — Rounding out the material panel: AO, Displacement, Tile Rotation, Clear Materials

Four quick follow-ups once the flat-texture bug above was actually fixed
and materials started looking real. All were additive to the same
override/original-fallback machinery each of the original 4 slots already
used (customTextures.ts/elementBaseline.ts/Viewport3D.tsx), not new
mechanisms of their own:

- **AO + Displacement maps** joined Base Color/Metallic/Roughness/Normal as
  two more upload slots. The one real risk checked before wiring them in:
  aoMap has historically needed its own separate "uv2" coordinate set in
  many engines, which this app's geometry doesn't have — confirmed directly
  in the installed three.js's own source (`WebGLPrograms.js`'s
  `getChannel()`) that a texture's `channel` property defaults to 0, and
  channel 0 means the ordinary `uv` set, not a second one — so both new
  maps sample the exact same UVs the box-projection fix above already
  populates, no extra geometry work needed. Displacement genuinely has a
  real limitation worth remembering: it moves existing vertices along their
  normal, and most IFC/BREP geometry is only a handful of vertices per flat
  face (a plain box/plane) with nothing to subdivide — it'll work, just
  with very coarse results on typical structural elements, unlike
  finely-subdivided game-asset geometry it's more commonly used on.
  Extending this preset config also meant touching the *backend* schema
  (`app/schemas/material_preset.py`) and its SQLAlchemy model default dict
  — a safe, non-migration change since the whole config is one opaque
  JSONB blob, confirmed by re-running the existing preset test suite
  (6 passed) after the change, not just assumed safe from the JSONB
  storage detail alone.
- **Tile Rotation** — spins a tile in place, mutating `texture.rotation`
  directly (same live-object-mutation pattern Tile Size already
  established, and TransformPanel.tsx before that). One correctness detail
  that would have been easy to miss: three.js rotates a texture around its
  own (0,0) corner by default, which reads as the whole tile sliding off
  the surface rather than spinning — fixed by setting `texture.center` to
  (0.5, 0.5) once at load time, so "rotate" actually means what it sounds
  like.
- **Clear Materials** — one button wiping every slot at once back to each
  mesh's captured original, instead of six separate ✕ clicks. Deliberately
  removes the whole per-object/element entry from `customTextures` state
  rather than looping the existing per-slot clear (which would leave a
  now-empty, still-present override object sitting in state) — "no
  override at all" and "an override object with every slot individually
  cleared" should be the exact same state, not two different
  representations of the same thing.

## 2026-07-11 (still same day) — Making Displacement actually work, without letting it lag the platform

Displacement mapping moves *existing* vertices along their normal — real
IFC/BREP geometry is typically a handful of vertices per flat face (a plain
box or plane), so there was almost nothing for it to visibly move. Maro
asked for subdivision to fix that, explicitly flagging the real risk up
front: "mindful that it may lag our platform if abused." That framing
shaped the whole design more than the subdivision math itself did.

The subdivision itself is uniform *midpoint* splitting (each triangle -> 4,
by adding a vertex at each edge's exact midpoint), not Loop/Catmull-Clark
smoothing — a midpoint of two points already on a flat plane is still on
that plane, so this adds vertex density without rounding or reshaping
anything, which is exactly right for architectural elements that are
supposed to stay flat and axis-aligned. Correctness first: verified the
clamping math against three real slabs from the hospital file before
trusting it — a 524-triangle slab requesting subdivision level 3 correctly
clamped down to level 2 (8,384 triangles, under the cap) instead of
exploding to level 3's actual 33,536.

Two separate caps, not one, because the abuse risk itself has two separate
shapes:

1. **Per-mesh** — one element with subdivision cranked up shouldn't be able
   to generate an unbounded number of triangles on its own. Enforced
   *inside* the subdivision function itself, not just by whatever range the
   UI slider allows — so it can't be bypassed by anything that calls the
   function directly.
2. **Scene-wide, per render pass** — the real "abused" scenario in this
   app specifically isn't one careless slider drag, it's Apply to Linked
   (built weeks earlier, for an unrelated reason): one click can apply a
   displacement+subdivision choice to *every* element sharing a material at
   once — hundreds of columns simultaneously, in this app's own real test
   file. A single mesh's own cap doesn't protect against that; a running
   scene-wide triangle budget, decremented as each subdivided mesh is
   encountered during the viewport's render-update pass, does — once
   exhausted, any further element that would want subdivision falls back to
   its own original geometry instead (displacement still applies, just
   coarser), so the *total* stays bounded regardless of how many elements
   happen to share one heavily-subdivided material.

One correctness detail that would have caused a real, if slow, memory leak:
once a mesh's `geometry` can be swapped to a generated subdivided copy and
back, "just dispose whatever `mesh.geometry` happens to be right now" on
unload is no longer safe — it frees whichever one is currently showing and
silently leaks the other (the original, if subdivision was active at that
moment; the subdivided copy, if it wasn't). Fixed by disposing every
geometry a mesh might be holding onto (current + captured original +
cached subdivided), not just the live one — and Apply Transform, which
bakes a transform permanently into a mesh's geometry, needed the same
"what counts as the *original* geometry just changed" treatment already
established for position/rotation/scale baselines: the freshly-baked
geometry becomes the new original from that point on, and any stale cached
subdivision from before the bake gets dropped rather than silently reused
against geometry that no longer exists.

## 2026-07-11 (still same day) — Six render modes, and everything that quietly assumed there'd only ever be one

Maro compared this app's render options against Synchro's own dropdown
(Wireframe/Hidden Line/Flat Shaded/Gouraud Shaded/Phong Shaded/Iray) and
Blender's Cycles/Eevee/V-Ray, asking for something more advanced than the
existing binary shaded/wireframe toggle. Worth being upfront about scope
before touching any code: Cycles/V-Ray/Iray are *path tracers* — a
fundamentally different technique (simulating individual light rays over
many accumulated frames) from what three.js's WebGL renderer does
(rasterization, the same family Eevee and every other Synchro mode belongs
to). Real-time path tracing exists in a browser via WebGPU, but it's far
too slow for interactively navigating a model this size — genuinely out of
scope, not a "maybe later" hedge.

The other five modes turned out to be real, not approximations: three.js
ships actual `MeshLambertMaterial` (Gouraud — pure per-vertex diffuse, no
specular at all) and `MeshPhongMaterial` (Phong — per-pixel specular via a
single shininess value) classes, distinct lighting models from this app's
default PBR (`MeshStandardMaterial`), not just different slider values on
the same material. Hidden Line reuses the existing black-line "Edges"
overlay (built for a completely different feature originally) forced on
underneath a flat, neutral, unlit occluder fill — the classic CAD technical-
drawing look, deliberately not showing each element's real colour, just a
subtle tint of whichever selection colour would otherwise be showing so a
selection stays identifiable even in monochrome-line mode.

The actual work was almost entirely elsewhere, though: every other feature
built into this material system over the last several sessions — texture
overrides, per-element override cloning (so editing one slab's material
can't leak onto a sibling sharing the same GLTF material instance), the
selection-tint tiers, AO/Displacement, subdivision — was written assuming
`child.material` was *always* the one real `MeshStandardMaterial`, because
until today it always had been. The moment a render mode needs to swap
`child.material` to a Lambert/Phong/unlit stand-in for display, every one
of those systems needed one place to keep meaning "the real underlying
material" regardless of what's actually rendered this frame — solved by
anchoring it once per mesh (`userData.standardMaterial`, captured the very
first time the material effect ever runs for that mesh, before any render-
mode swap could have touched `child.material` yet) and rerouting the
existing override/clone/tint logic to read and write *that*, only
resolving the final on-screen material as the very last step.

Two real regressions this uncovered on its own, in code this session never
otherwise touched: the "everCustomized → needsUpdate" flag never fired for
a pure render-mode change on an element with no texture overrides at all —
`flatShading` is a shader-compile-time parameter (confirmed directly in
three.js's own `WebGLPrograms.js`, not assumed), so Flat Shaded wouldn't
actually take visual effect on an untouched element without an explicit
recompile trigger. And separately, the 4D timeline/animation-profile
system's own `collectStandardMaterials` — built for date-based colour/
opacity playback, nothing to do with render modes at all — read
`child.material` directly and filtered to `instanceof MeshStandardMaterial`;
once a render mode could swap that reference to a different class, that
filter would have started silently finding nothing to animate on any
element with Gouraud/Phong/Hidden Line active, breaking 4D playback colour
in a way that would have looked like an unrelated bug in a completely
different feature. Both catches came from grepping for every other place
in the module that reads `.material` directly, not from testing render
modes in isolation — the real risk in a change like this was never the six
render modes themselves, it was everything built earlier that quietly
depended on there only ever being one kind of material.

Disposal needed the same "don't just free whatever's currently showing"
treatment already given to subdivided geometry — a mesh's real PBR material
can now be one thing while a cached Gouraud/Phong/Hidden-Line stand-in
sits unused in its `userData` (e.g. the user tried Gouraud, then Phong —
both stay cached simultaneously, only one ever displayed at once), so
unload now disposes every material a mesh might be holding onto
(current display + the real standard material + every cached variant),
deduplicated, not just the live one.

## 2026-07-11 (still same day) — Phong dropped same-day, and "real-time path tracer" turned into something buildable

Two quick follow-ups closed out the render-mode work. First, Maro tried the
new dropdown and asked to drop Phong Shaded, keeping Wireframe/Hidden Line/
Flat/Gouraud/Rendered(PBR) — removed the code path entirely rather than
just hiding it from the UI (a `getRenderModeVariant(source, 'gouraud' |
'phong')` collapsed to a single-purpose `getGouraudVariant(source)`, one
fewer cached variant key to track through the disposal/caching machinery
added just hours earlier) — dead, unreachable branches aren't worth
carrying once a feature's actually been used and trimmed back.

Second, and more interesting: "ok real time path tracer, i just wont move
around so it gives me a good preview." Checked what that would actually
require before writing anything — `three-gpu-pathtracer`'s own
`peerDependencies` want three.js ≥0.180; this app is pinned to 0.169, 11
minors behind, with a lot of direct three.js internals usage elsewhere in
this same module (custom BufferGeometry building, material property
access) that a jump that size could plausibly break. Laid out the real
cost (version bump + regression risk + WebGPU + 3 new dependencies) before
touching anything, and asked whether to de-risk the upgrade first, do it
all at once, or take a lower-risk alternative that stays inside the
existing raster pipeline. Maro picked the alternative.

What that turned into: "real-time path tracer, but I won't move the camera"
is actually a well-known, much cheaper trick — boost the existing raster
pipeline's own quality knobs only while the camera is genuinely idle, since
none of them are affordable to run at full strength during live orbiting.
Tracks OrbitControls' own real 'start'/'end' interaction events (not
polling for "no mouse movement"), and while idle: supersamples via R3F's
own `dpr` prop (clamped to [1,2] normally, [1,3] idle), doubles N8AO's
`aoSamples`/`denoiseSamples` (16→64, 8→32 — verified as real, tunable knobs
by reading N8AOPostPass's own source rather than guessing what
`@react-three/postprocessing`'s wrapper exposes), and doubles the shadow
map resolution. Not real path tracing — no global illumination, accurate
reflections, or soft shadows from actual light transport, still the same
underlying look — but a genuine, honestly-scoped improvement to how clean
that look is, built with zero new dependencies and no version bump.

The "also include these options when I want to capture" half of the ask
turned Capture from "always instant" into "always high quality" —
mid-interaction Capture clicks now force the same boosted settings on,
wait a few *real* animation frames (a React state update isn't synchronous
with what next actually gets drawn to the canvas — the naive version would
have screenshotted the *pre-boost* frame) before reading pixels back, then
revert. An idle Capture click already sees boostQuality=true and skips the
wait entirely, so nothing about the common case (frame the shot, pause,
then click Capture) got slower.

## 2026-07-11 (still same day) — "Go automode": HDR-in-capture, real render settings, and a dpr bug the new work surfaced

Maro said "welldone, go automode and implement the others also" — the
remaining pieces from the earlier render-modes planning pass — plus a
specific new ask: an option to show the HDR background specifically when
capturing/exporting, independent of whatever the live viewport happens to
be showing.

**Render/Capture Settings**: a new popover (gear icon, next to Capture/
Export Video) with Show HDR Background, Resolution (1×/2×/4×), and — for
Export Video — Duration and Frame Rate, persisted the same
load/save-to-localStorage way as ViewerSettings but kept as its own
separate settings object (`renderCaptureSettings.ts`) since these describe
what an *output* should look like, not the live working view. HDR
background specifically needed a real override mechanism, not just reading
the live setting: `captureBackgroundOverride` forces `<Environment>`'s own
`background` prop to whatever the popover says right before a capture/
export, independent of the live `environmentBackground` toggle, then
reverts — same "force a state, wait a few real frames, then revert"
pattern the idle-quality boost from earlier today already established for
video export used it continuously for the whole recording, not just a
few frames, since it keeps redrawing for several seconds rather than
reading back one frame.

**A real dpr bug, caught while building Resolution, not looked for on its
own**: wiring an explicit resolution multiplier meant re-deriving exactly
how the earlier idle-quality boost's own supersampling worked — and
`@react-three/fiber`'s own source (`calculateDpr`) showed `dpr={[min, max]}`
*clamps* `window.devicePixelRatio` into that range, it does not multiply
it. On a standard 1× desktop monitor (the common case on Windows,
devicePixelRatio === 1), `[1,3]` and `[1,2]` both clamp to exactly 1 —
identical results. The earlier "supersampling boost while idle" had been a
silent no-op the entire time on that hardware, only ever doing anything on
an already-HiDPI display already reporting >2. Fixed by computing a real
multiplier (`window.devicePixelRatio * dprMultiplier`, capped at 4) instead
of a clamp range — this is exactly the kind of thing that never surfaces
from code review or typechecking, only from actually tracing through what
a number *means* before building a second feature on the same foundation.

**Camera Views + FOV — deliberately not built**: the original plan (from
several sessions ago, before this one) included extending saved Camera
Views with field of view. Read the backend model's own docstring before
touching it: `CameraView`'s own model file already documents, from an
earlier session, that FOV was *deliberately* excluded — "a saved view just
repositions the existing camera, it doesn't change the lens," FOV treated
as one global viewer-wide setting rather than a per-viewpoint property.
That's a reasoned decision already made, not a gap this session happened
to notice — skipped it rather than silently reversing someone else's
(this same assistant's, in an earlier session) documented reasoning without
being asked to.

**Fly Mode**: drei's `FlyControls` (free 6-DOF: drag-to-look + WASD/R-F
movement, no orbit pivot) swapped in for OrbitControls via conditional
rendering, toggled from the toolbar — "navigate from inside the camera"
the way Blender's own Fly Navigation works, as opposed to this app's
existing orbit-around-a-target model. The two control schemes don't share
meaningful state (OrbitControls has a `target` point to orbit; FlyControls
has none), so rather than trying to force one ref to serve both, Save
View/Frame Selected (which read the orbit target) are just disabled with a
clear reason while flying — both already no-op safely via their own
existing null checks either way, the disable is purely about not leaving a
button that silently does nothing with no explanation.

**Real-time path tracing — checked and explicitly descoped, not silently
skipped**: before touching anything, confirmed `three-gpu-pathtracer`
requires three.js ≥0.180 against this app's pinned 0.169 (11 minors
behind), a real regression risk given how much of this codebase reaches
directly into three.js internals already. Laid out the actual cost (version
bump + WebGPU + 3 new dependencies) and asked before proceeding; Maro chose
the lower-risk path (boost the existing raster pipeline while idle) instead
of the version-bump/new-pipeline route. Recorded as its own thing, not
folded into "done," since it's a materially different feature (no real
global illumination/accurate reflections) that could still be revisited
later with the real cost now already known rather than needing
re-discovery.

## 2026-07-11 (still same day) — Paths / "Follow Path": a migration that never
## created its own tables, then a whole feature's frontend built from a
## backend-only checkpoint

Picked back up mid-feature: an earlier pass this same day had built the full
backend for Blender's "Follow Path" (per Maro: "in blender you can add a
curve, edit it and set a path from point a to be... i can then place an
object to follow that path") — `Path`/`PathFollower` models, schemas,
services, routes, wired into `main.py`, plus `ElementKeyframe` extended with
a `path_progress` field and a `camera` source_kind — but stopped there, with
zero frontend and an unrun migration.

**The migration itself was broken before touching any frontend code.**
Named `add_paths_and_path_followers_tables`, but its `upgrade()` never
actually created either table — autogenerate had instead picked up an
unrelated `postgresql_nulls_not_distinct` metadata drift on eight completely
different tables (cost/ICD/risk unique constraints) and the real
`create_table` calls never made it into the file at all. Running it as-is
would have left every new endpoint 500ing against tables that don't exist,
while the migration history claimed they'd been created. Caught by actually
reading the generated file before running `alembic upgrade`, not by running
it and seeing what broke — deleted it, regenerated fresh, and manually
stripped the same unrelated constraint-drop noise back out of the new one
(left a comment explaining why, so it doesn't look like an oversight next
time autogenerate is run against this schema). A concrete instance of a
standing project habit paying off: verify a generated artifact does what its
own name says before trusting it.

**Then the actual frontend**, built to match this app's own established
conventions rather than inventing new ones: `paths.ts`/`pathFollowers.ts`
(plain CRUD clients, same shape as `sectionBoxes.ts`), `pathCurve.ts` (a thin
wrapper over three.js's own `CatmullRomCurve3` — Blender's Follow Path is
conceptually exactly this: a smooth spline walked by arc-length parameter,
`closed` mapping straight onto the curve's own cyclic flag), `PathGizmo.tsx`
(the curve line + draggable control-point handles, plus a click-to-place
mode for adding new points), and `PathsPanel.tsx` (a new dockable panel
alongside Sections/Camera Views/Collections). Two real scope questions came
up that weren't obvious from the code alone, asked rather than guessed:
click-to-place vs. a numeric point list (Maro picked click-to-place, closer
to how Blender's own curve-draw feels), and whether camera-path-following
should ship this pass (deferred — object-following only, camera binding
left for later, since it would've meant a third camera-control mode
alongside OrbitControls/Fly Mode this session never touched).

**Click-to-place needed to "win" over the viewport's existing, already-
complex click handling without touching it.** Rather than threading an
add-point-mode check through `ModelObjects`' selection/box-select/isolate
logic, `PathAddPointCatcher` attaches a *native* `pointerdown` listener on
the canvas element in the capture phase and calls `stopPropagation()` —
capture-phase listeners run before React Three Fiber's own bubble-phase
event system gets a chance to fire any per-mesh handler, so add-point mode
needed zero changes to any existing selection code to take priority while
it's active.

**Follow Path reuses `ElementKeyframe`'s date-keyed machinery for
`path_progress`, exactly as the backend was designed to** — a "Mode C"
resolution pass added alongside the existing Mode A (schedule-driven) and
Mode B (manual keyframe) passes in `TimelinePlayback`, mesh-kind targets
only (same v1 scope Mode B itself already has, for the same reason: no
stable per-sub-element identity for an IFC selection yet). Deliberately
*not* folded into `ResolvedTimelineTarget`'s own `keyframeTracks` shape — a
path-bound object's position is computed directly from the curve at whatever
`path_progress` says, not offset from a captured base position, so it's a
structurally different kind of target, resolved and applied as its own
parallel pass. `TransformPanel`'s Location fields lock read-only the moment
an object has a live `PathFollower` binding (with a one-line explanation why
in the UI) rather than staying editable-but-silently-overwritten every
frame — the same lesson from this same day's earlier keyframe-locking bug,
applied preemptively this time instead of needing a bug report first.

**Verification**: 19 new backend tests (paths CRUD, follower upsert-not-
duplicate semantics, cascade-delete, the new `path_progress`/`camera`
keyframe fields) all pass; the full existing suite stayed green (593 passed,
one pre-existing `test_create_activity` flake that passes standalone —
unrelated to anything touched here, not chased further). Frontend
`tsc --noEmit` and a real production `vite build` both came back clean. What
this pass could *not* verify: the actual in-browser interaction (click a
point, drag a handle, watch an object follow) — this app's real Auth0 login
has no dev bypass, and this environment has no headless-browser driver
available, so both dev servers were started and left running (backend on
:8000, frontend on :5173) for a manual check instead of a claimed-but-
unverified "done." A real gap worth closing before the next 3D-viewport
feature needs the same kind of check: this project has no scripted way to
get a logged-in browser session for automated smoke-testing yet.

## 2026-07-12 — Follow Path's frontend actually got exercised, and it took
## four separate bugs before it truly worked

The previous entry's own worry ("no scripted way to get a logged-in browser
session") played out exactly as flagged: manual testing turned up four real
bugs in the Follow Path frontend, none of which typecheck/build/the
existing test suite could have caught, each only visible by actually
watching an object try to move.

**Bug 1 — the object never sat on the curve at all**, landing near the
model's own centre instead. Path points are captured in *world* space
(`PathAddPointCatcher`'s own raycast `hit.point`), but every imported
object sits inside its own up-axis-correction `<group>` (`Viewport3D`'s
per-object wrapper reconciling a file's authored up-axis against the live
viewer setting) — `object.position` is *local* to that group, not world
space. `applyPathFollow` was copying the raw world-space curve point
straight into `object.position`, silently wrong the moment that group's
correction rotation wasn't identity (i.e. the moment source and display
axes actually differed — which is exactly when Maro was testing, "Z up
(Blender)"). Mode A/B never needed this conversion because they only ever
offset from an object's own already-local `basePosition`; Mode C was the
first feature to inject a value from outside the object's own space at
all. Fixed with a `toLocalPoint` helper (`object.parent.worldToLocal`) —
`lookAt` didn't need the same treatment, three.js's own implementation
already converts its target through the parent's world matrix internally.

**Bug 2 — Play did nothing at all, not even the clock.** `scheduleRange`/
`keyframeRange`/`timelineRange` in FourD.tsx were plain per-render function
calls, handing back a brand-new `Date`-bearing object on *every* render
regardless of whether activities or keyframes had actually changed.
TimelineWindow's own Play button runs a `requestAnimationFrame` loop that
depends on `scheduleStart`/`scheduleEnd` *by identity* to keep accumulating
real elapsed time across frames (`lastTimeRef`) — a fresh identity on any
unrelated re-render tore that effect down and rebuilt it, resetting
`lastTimeRef` to null before a meaningful delta could ever accumulate. Play
looked completely frozen; a manual scrub worked fine since it's
self-contained local state inside TimelineWindow, untouched by this.
Wrapped in `useMemo` keyed on the real inputs.

**Bug 3 — the same identity-churn bug, one level further downstream.**
`resolvedPaths` (a `.map()` over `paths`, applying an in-progress drag
preview) had the identical problem: a fresh array every render, feeding
into `Viewport3D`'s own `paths` prop — a dependency of `TimelinePlayback`'s
own path-resolution effect. Selecting a scene object makes the whole
module re-render on literally every animation frame already (`onTick` ->
`setTransformTick`, so TransformPanel's Location fields stay live during
Mode A/B playback), so this was tearing that effect down and rebuilding it
60x/sec while anything was selected. Also wrapped in `useMemo`.

**Bug 4 — the real one, once the clock actually ran: the object still
didn't move during Play, only "snapped" to the right spot the instant
Pause was hit.** Traced by re-deriving the exact per-frame ordering rather
than guessing further: Mode B's own per-object keyframe-track loop builds
a `tracks` map from *every* `ElementKeyframe` row matching that object,
with no filter on `field` — including `path_progress`, which is Mode C's
own reserved field (consumed separately, into `progressTrack`, a few lines
below). A path-bound object with a `path_progress` keyframe therefore
*also* qualified as a Mode B target, with `keyframeTracks = { path_progress:
[...] }` and no `pos_x`/`pos_y`/`pos_z` entries at all.
`applyKeyframedTransform` resets any axis with no matching track back to
`target.basePosition` — so, every single frame where the date had changed,
Mode C would correctly set the object's position from the curve, and Mode
B would run right after (same `useFrame` callback, same tick) and stomp it
straight back to its pre-bind position. Continuous Play changes the date on
literally every frame, so the stomp fired every frame, and the object never
visibly moved. Stepping or dragging only *looked* fine because the stomp
and Mode C's own next unconditional correction happen within about one
frame of each other — imperceptible as a single action, but the moment the
date kept changing every frame (Play), the stomp won every time. Fixed by
excluding `field === 'path_progress'` from Mode B's track-building loop.

All four were only findable by actually watching motion happen, or not
happen, in a running browser — exactly the gap the previous entry named.
None of them would have shown up in `tsc --noEmit`, `vite build`, or the
593+19 backend tests, which is the whole reason this project's own habit is
"verified increments, confirmed by the person actually looking at it" over
trusting a green build.

**Also added, same session, per Maro: "the keyframes on the timeline need
to be movable, editable, deletable"** — the diamond markers on
TimelineWindow's own scrubber were click-to-jump only, with no way to
reschedule or remove one without first navigating to its exact date. Now
draggable (native pointer events on the marker itself, since it isn't a
real range control — same clientX-to-date math the slider already uses,
just against the marker track's own bounding rect) with a live preview
while dragging, and right-click to delete. Both act on *every* field keyed
on that exact day at once, not one field at a time — matching Blender's own
dopesheet summary-row convention for a per-object track where several
channels share a frame, and matching what "a keyframe" visually means on
this scrubber (one diamond can represent several `ElementKeyframe` rows
underneath). There's no PATCH route for this table, so "move" is
implemented client-side as create-at-the-new-date-then-delete-the-old,
reusing the same insert-or-overwrite-at-this-exact-date semantics the POST
route already has — deliberately not adding a new backend endpoint for what
two existing calls already cover. Not yet manually verified in-browser
(written and shipped for Maro to check on waking, same "server left running
for a real check" situation as the rest of this feature) — `tsc --noEmit`
and `vite build` both clean.

## 2026-07-12 — Placemark/Footnote/Comment: reusing two existing tables
## instead of building a third animation system

Maro sent a Navisworks screenshot (Comment/Footnote/Placemark toolbar) and
asked for the same, with two ways to animate a Placemark/Footnote: manual
keyframes, or "you use the profiles to pop a placemark" — and, shown the
actual Animation Profile editor (Trigger/Transform/Opacity/Colour/
Interpolation), confirmed it should just work with that existing system,
not a simplified version. Planned properly first (EnterPlanMode) given the
size — a new spatial entity, tied into both animation modes, plus a
separately-scoped review-comment flow — rather than guessing at scope
mid-build.

**The key design decision, and the one that kept this from becoming its
own parallel animation system**: `ModelElementLink` and `ElementKeyframe`
are already polymorphic on `source_kind` (`"ifc"`/`"mesh"`, plus `"camera"`
from Follow Path). Adding `"annotation"` as a third value — element_ref is
the Annotation row's own id — meant a Placemark/Footnote could link to an
Activity + AnimationProfile, or get manual position/`visible` keyframes,
using the *exact* existing tables, existing endpoints, existing frontend
CRUD, and existing pure functions (`computeAppliedAnimationStateAt`,
`interpolateKeyframeTrack`). Zero new animation math. This is the same
pattern `path_progress`/`source_kind="camera"` already established for
Follow Path — extend the two tables that already carry Mode A/B data
rather than inventing a fourth data model each time a new thing needs to
move on a timeline.

**Comment is deliberately a separate, much simpler table** — attached to a
CameraView, no 3D position, not animated, since a real review comment
belongs to "the shot," not a point in space. Splitting it out kept the
whole animation-integration effort scoped to just Annotation (Placemark +
Footnote), which actually needed it.

**Resolution architecture — a real lesson carried forward from tonight's
own four-bug Follow Path debugging session, applied preemptively this
time**: rather than folding a fourth mode into `TimelinePlayback`'s already
large central resolver (which every one of tonight's earlier bugs lived
inside), each `AnnotationMarker` resolves its *own* Mode A/B state in its
*own* `useFrame`, reading the same already-memoized `activities`/
`modelElementLinks`/`animationProfiles`/`elementKeyframes` props
`TimelinePlayback` already receives. A marker is an Html overlay + a plain
unwrapped mesh, not a `THREE.Object3D` with a `MeshStandardMaterial` for
that resolver's own machinery to touch anyway — decentralizing it wasn't
just safer, it was the more natural fit. Everything inside that `useFrame`
mutates refs directly (position, material opacity, a DOM node's own
`style.opacity`/`display` for the Html label, the leader line's buffer
geometry) rather than React state, deliberately avoiding the exact render-
churn bug class (`resolvedPaths`, `timelineRange`) tonight's earlier
session spent hours tracking down.

**Two real gaps caught by TypeScript, not by guessing** — widening
`ModelElementLink.source_kind` naively (a shared `SourceKind` type used
everywhere, including Collections member-ref resolution and the
mesh/IFC-only Activity-linking UI) broke type-checking in three unrelated
files, because those call sites correctly assume only real geometry can
appear there. Fixed by introducing a second, wider
`ModelElementLinkSourceKind` type just for the one place that actually
needs `"annotation"`, leaving every existing consumer's stricter assumption
intact — and by explicitly filtering `source_kind !== 'annotation'` out of
`resolveActivityLinksToIsolationTargets` (Isolate has nothing to resolve an
annotation link to; letting it through silently would've been a real,
if minor, runtime wrong-behaviour bug the type system happened to catch
first).

**A near-circular-import**, caught before it became a build error:
`AnnotationMarker.tsx` needed `pickActiveLink`/`ResolvedTimelineLink` (the
"which of several links is chronologically active" logic), which lived
inside `Viewport3D.tsx` — but `Viewport3D.tsx` needs to import
`AnnotationMarker.tsx` to render it. Moved both to `timelinePlayback.ts`
(the existing home for this exact class of pure animation-math function)
rather than duplicating the logic or fighting the circular reference.

**Scope decisions made and written down, not silently assumed**: icon is a
small fixed emoji-glyph set, not custom-uploaded images; a Footnote's
leader target is mesh-kind only in v1 (same "no stable per-sub-element
identity yet" reasoning every other IFC-adjacent feature this session has
already landed on for keyframing/Follow Path); dragging a marker persists
its own base `position_x/y/z` even when Mode B keyframes exist for it,
same "editing the base value doesn't fight the animated display until you
understand the precedence" behaviour TransformPanel's own fields already
have for meshes.

Backend: 14 new tests (`test_annotations.py`, `test_comments.py` —
CRUD, cascade-delete on project/camera-view removal, the new `visible`
keyframe field, `source_kind="annotation"` accepted by both polymorphic
tables), full suite 621 passing (607 + 14, no regressions). Migration
verified before running (habit paying off again — this one's
`create_table` calls were actually present this time, unlike the Follow
Path migration two entries up). Frontend `tsc --noEmit` and `vite build`
both clean. Not yet manually verified in-browser — same standing gap this
project has (no Auth0 dev bypass, no headless browser here) — dev servers
left running for Maro to check on waking: place a Placemark, drag it, key
its visibility, link one to an Activity's existing profile and confirm
Play actually animates it using that profile's own settings.

## 2026-07-12 (later same day) — Two real bugs found by actually clicking
## it, then a redo once a fuller reference photo showed the first pass
## "wasn't nice"

The very first thing tried after waking up threw 404s on the new
`/api/v1/annotations/`/`/api/v1/comments/` routes. Turned out to be a real
process-management bug, not a code bug: an earlier session's backend
restart had killed the reloader parent but not the worker it had spawned
via Python's own `multiprocessing.spawn_main` — Windows `taskkill /F` on a
parent doesn't touch orphaned children by default (needed `/T` for the
whole tree). That orphan had been serving every request since the *previous
night*, quietly running yesterday's code the whole time this session's own
`main.py` changes were being made — a second attempted restart made the
exact same mistake before `Get-CimInstance Win32_Process -Filter
"ProcessId=..." | Select CommandLine` on the still-listening PID finally
showed the `parent_pid=` giveaway. Fixed by actually killing every
`python.exe` process before relaunching, not just the one PID that seemed
like "the server."

**A second, much smaller bug**: a brand-new Comment started with
`text: ""`, and the row's non-editing display was just `{comment.text}` —
a genuinely empty, invisible `<span>` with nothing on the page to
double-click. Fixed two ways: a placeholder ("click to add a note") for
the empty state, and defaulting a fresh comment straight into edit mode so
there's nothing to discover in the first place.

**Then the bigger correction.** Maro sent a second, much fuller Navisworks
screenshot (the actual 3D View Properties → 3D Notations panel, live
viewport, full property grid) and said the first pass "is not nice."
Comparing against it surfaced three real gaps, confirmed via follow-up
questions rather than guessed at:

1. Comment had been modeled as a review note attached to a saved Camera
   View, no 3D position — because the *first* screenshot was just a
   toolbar dropdown with no shape information to go on. The fuller
   reference showed Comment listed in the same "3D Notations" list as
   Footnote/Placemark, same property grid, same everything — a spatial
   marker, not a viewpoint-scoped note. Wrong shape, not a styling
   miss — worth calling out because it's exactly the risk of building
   from a single toolbar icon's dropdown with no further reference: the
   *names* were right, the *shape* was a guess.
2. The note text itself was a tiny icon plus a hover-only badge — the
   reference's own "Area:"/"Length:" boxes are permanently visible,
   styled callout boxes connected to their point by a real leader line.
3. No style controls at all beyond a single colour swatch, against a
   reference with a full Design/Colors/Behavior property grid (background/
   border/text colour, font size, thick border, distance-based hide).

Given Comment needed to become a spatial `kind` anyway, the whole
CameraView-attached `Comment` model/table/panel from earlier that day got
deleted outright rather than migrated — same-session, unshipped work, nine
files gone in one pass (`comment.py` model/schema/service/api,
`comments.ts`, `CommentsPanel.tsx`, `test_comments.py`, plus every bit of
`FourD.tsx` wiring: state, handlers, panel registration, toolbar button,
localStorage keys, the `activeCameraViewId` tracking added specifically
for it). `Annotation` absorbed `kind="comment"` and eight new columns
(`has_background`, `background_color` — renamed from the old single
`color`, keeping existing values via `UPDATE ... SET background_color =
color` in the same migration rather than silently discarding them —
`border_color`, `thick_border`, `text_color`, `font_size`,
`hide_closer_than`, `hide_farther_than`), all added with real
`server_default`s since the table already had a live row from the first
pass's own testing — a bare `NOT NULL ADD COLUMN` against existing data
fails outright, not something autogenerate writes on its own.

**Rendering redo**: Placemark is now a real Google-Maps-style balloon pin
(the classic `border-radius: 50% 50% 50% 0; rotate(-45deg)` CSS trick,
inner content counter-rotated so the icon reads upright) instead of a
plain hover badge. Footnote/Comment render as an always-visible callout
box using every one of the new style fields, floating a fixed world-unit
height above its own anchor point on a real 3D "stem" line — plus, when
bound to a mesh element, a *second* leader line straight to that element's
live position, so it keeps pointing at a moving/animated target rather
than a fixed spot. Distance culling (`hide_closer_than`/
`hide_farther_than`) is one more per-frame check ANDed into the same
`shown` boolean the existing Mode A/B visibility resolution already
computes — same ref-mutation, no-React-state architecture as everything
else in this marker, carried forward deliberately rather than becoming a
third source of the render-churn bug class chased down earlier this
session.

Backend: extended `test_annotations.py` (comment kind, every new style/
behaviour field, a font-size-out-of-range rejection case), `test_comments.py`
deleted along with the feature it tested. Frontend `tsc --noEmit` and
`vite build` both clean. Not yet manually re-verified in-browser — same
standing gap, and this time worth checking specifically: does the callout
box actually read clearly against the model, does a bound leader line keep
tracking a moving element, does distance culling visibly kick in when
zooming past the configured bounds.

## 2026-07-12 (later still) — "So what's the difference" turned into real
## Comment/Footnote differentiation, then two more rounds of the profile-
## vs-path fight, then a proper multi-track dope sheet

**Comment vs Footnote had no real difference** — Maro noticed both
rendered identically apart from the label, a fair catch: the redo earlier
today had unified them down to the same box style with no distinguishing
default. Fixed with two independent things, both requested together: (1)
`status` ("open"|"resolved") added to Annotation, meaningful only for
kind="comment" — a Footnote is a permanent technical callout with nothing
to resolve, a Comment is a review note you close out, matching real
Navisworks semantics; resolved comments dim to 50% opacity and strike
through, folded into the *same* per-frame opacity write `useFrame` already
owns (a static CSS opacity would've just been overwritten every frame by
the Mode A/B-resolved value — same lesson about who owns what style
property, applied on sight this time rather than needing to be
rediscovered). (2) Kind-specific defaults: Footnote now defaults to 🚩,
Comment to 💬 (Placemark keeps 📍), plus Comment gets rounded speech-
bubble corners vs Footnote's sharp technical-callout ones — cosmetic, but
immediate and free.

**Then "the path animation doesnt work with the profiles"** — a real
regression from the very first Mode-A-vs-Mode-C fix a few entries up. That
fix only guarded Mode A's own transform block against a path-bound object.
Reported fixed, then immediately reported broken again ("profile + path
now both fight/glitch") — the *second* look found Mode B's
`applyKeyframedTransform` has the exact same flaw: it resets any axis with
no explicit keyframe back to `basePosition`, so a path-bound object that
also happened to carry an unrelated keyframe (rotation, or a leftover
position key from earlier testing) got stomped by *that* code path
instead, unaffected by the first patch. Two one-off exclusion checks in a
row, both incomplete, was the tell that this needed a structural fix
instead of a growing list of "and also skip this if path-bound" guards
sprinkled through every mode. Fixed by reordering instead: Follow Path
(Mode C) now applies dead last in the per-frame loop, after Mode A and
Mode B have both had their say — path position is unconditionally the
final word for a bound object every frame, full stop, with zero awareness
required in any other mode. Opacity/colour are a separate, untouched code
path, so a path-bound object linked to a profile still fades/recolours
correctly on top of following the curve.

**Then the actual feature ask**: "underneath the animation timeline...
actors with a sub line with keyframes on those, so the preset, and 3d path
and the transform ones" — the single scrubber's diamond markers only ever
showed the *current viewport selection's* keyframes, one pooled row for
all nine transform fields. Planned properly (confirmed: Location/Rotation/
Scale as three separate sub-lines not one pooled line; every mesh/IFC/
Annotation actor included, not just meshes; Preset stays read-only here —
dragging its bar would mean rescheduling the underlying Activity itself, a
genuinely different, schedule-editing feature). Built as a new
`AnimationActorsList.tsx`, project-wide rather than selection-scoped:
actor identity is `{sourceKind, elementRef}` unioned across
`modelElementLinks`/`elementKeyframes`/`pathFollowers` (memoized on those
three already-stable arrays — deliberately not a new instance of this
session's own render-churn bug class), each actor showing only the
sub-tracks it actually has data for (Preset bars from linked Activities'
own start/finish, 3D Path/Location/Rotation/Scale as day-grouped, drag-to-
move/right-click-to-delete markers). The editable sub-tracks reuse
TimelineWindow.tsx's own existing single-actor marker drag interaction
verbatim, generalized to whichever day-grouped list a given actor+field
resolves to instead of always the current selection, and call straight
through to the same `onMoveKeyframes`/`onDeleteKeyframes` in FourD.tsx —
already generic over any `ElementKeyframe[]`, so this needed zero backend
or handler changes, purely new UI plumbing over data every other panel in
this file already loads project-wide. IFC actors are shown but not
click-to-select (would need the same async GUID→expressID web-ifc lookup
Mode A's own resolution does, not worth it for a click handler yet — same
"IFC sub-element identity is v1-out-of-scope" line this session has drawn
several times already). `tsc --noEmit`/`vite build` clean; not yet
manually checked in-browser.

## 2026-07-12 (later still) — "Advanced 4D": baseline vs actual, brought
## into the 3D viewport itself

Maro asked for baselining/variance analysis in the 4D module. Turned out
the *scheduling* half already existed end-to-end — `ScheduleBaseline`
capture/assign, `Activity.bl_start`/`bl_finish`/`variance_days`, Gantt
ghost bars, Activity Table columns, all built and working — confirmed by
research before writing a line of code, so nothing there got rebuilt. What
was actually missing was bringing that comparison *into the viewport*:
colour-coding elements by variance, and a second, dockable, resizable 3D
pane showing the same model animated from the baseline's dates instead of
the live ones, side by side with the real one.

**The one real technical question, thought through before building**: a
`THREE.Object3D` can only belong to one scene graph, so the same imported
mesh/IFC hierarchy can't be mounted into two `<Canvas>`es. Cloning beats
re-importing (three.js already shares `.geometry`/`.material` by
reference on `Mesh.copy()` — no GPU buffers get duplicated, only the
lightweight scene-graph nodes) — but not via `Object3D.clone()` itself:
its own `copy()` does `JSON.parse(JSON.stringify(source.userData))`, and
by the time a mesh has been on screen for even a moment, `ModelObjects`
has already hung real, non-JSON-serializable object references off
`userData` (`standardMaterial`, `subdividedGeometry`, `edgesHelper`).
`sceneClone.ts`'s `cloneSceneHierarchy()` walks the tree by hand instead —
new Mesh/Group per node, geometry/material by reference, only the one
genuinely safe userData key (`expressID`, a plain number) — sidestepping
the risk rather than trying to sanitize three.js's own copy path.

Mode A (Activity+AnimationProfile) turned out to be the *only* animation
source that reads Activity dates at all — Mode B (manual keyframes) and
Mode C (Follow Path) aren't schedule-driven, so a baseline pane plays them
identically to the live pane automatically, no special-casing needed.
`TimelinePlayback` (Viewport3D.tsx) got exactly one new prop,
`dateField: 'live' | 'baseline'`, swapping which two Activity fields feed
Mode A's own resolution window — everything downstream
(`ResolvedTimelineLink`, `pickActiveLink`, `computeAppliedAnimationStateAt`)
stayed untouched, since it already just consumes whichever dates got
resolved in.

**A real bug caught before it shipped, not after**: the new
`BaselineViewportPane`'s own clone-cache `useMemo` initially listed
`importedObjects` itself as a dependency alongside a content-based
position/rotation/scale string. `FourD.tsx`'s own `viewportObjects` (what
feeds *both* the primary viewport and this new pane) has always been a
plain `.map()` recomputed fresh every render — fine for the primary
viewport's own cheap per-render re-map, but including that ever-fresh
array in this *specific* memo's dependency list would have made it
recompute — re-cloning the *entire* scene hierarchy — on literally every
render, since React reruns a memo the instant *any one* dependency's
identity changes, regardless of whether the content-string one actually
changed. Dropped the array from the dependency list entirely (the closure
already reads the current `importedObjects` when the memo *does* run; the
string alone is what should gate whether it runs at all) — caught by
re-reading the diff before calling this done, not by anyone actually
hitting the perf problem live.

**A genuine editing mistake, caught immediately by diffing against `git
HEAD` rather than trying to eyeball-fix a garbled multi-thousand-line JSX
tree**: reusing the single `<Viewport3D>` invocation in two different
structural positions (standalone, or as `SplitRow`'s first child) needs a
plain variable, since JSX can't parametrize "render this exact element in
either of two spots" without one — but the first attempt at extracting it
went wrong mid-edit and left the file with a duplicated, half-orphaned
copy of the whole prop block outside any return statement. Rather than
trying to manually patch the mess, `git diff --stat` (a suspiciously
large, pure-insertion diff) plus `git diff` itself (showing exactly which
hunk was the bad one, since every other change that same edit pass made
was correct and staged fine) made the actual damage obvious and let it get
surgically removed in one clean revert, then redone properly: the
`<Viewport3D>` JSX pulled out into a `const viewport3DElement = (...)`
*before* the component's own `return`, referenced by both the
`compareBaselineOpen` ternary's branches — one extraction, zero
duplicated prop lists. Worth remembering: when a multi-part in-place edit
goes visibly wrong, checking the diff against the last commit is a faster
and safer way back to a known-good state than trying to hand-repair
whatever's now on screen.

Backend: zero changes — this entire feature reads data (`bl_start`/
`bl_finish`/`variance_days`) the Scheduling module already fetches and
returns on every `Activity`. Frontend `tsc --noEmit`/`vite build` clean.
Not yet manually checked in-browser — same standing gap as always, and
this time specifically worth checking: does the split stay usable/
resizable, does toggling Variance Colours actually tint a baselined,
behind-schedule element red, and does the baseline pane's own animation
timing visibly diverge from the live pane wherever `start`/`finish` and
`bl_start`/`bl_finish` actually differ.

## 2026-07-12 (even later) — Clash Detective: Navisworks-style clash
## detection, built on machinery that already existed

Maro asked for clash detection "similar to Navisworks" off a screenshot of
its Clash Detective dialog. Researched first (3 parallel Explore agents)
rather than assuming a blank slate, and it paid off: two of the three real
pieces this needed already existed. Collections (`collection.py`/
`collection_member.py`, built 2026-07-11) are already exactly Navisworks'
"Selection Set" concept — a loose, GUID-based `(source_kind, element_ref)`
grouping that survives reloads — so a clash test's "3D Object 1"/"3D
Object 2" groups became `group_a_collection_id`/`group_b_collection_id`
pointing at two existing Collections, not a second selection system built
in parallel. And `ifcModel.ts`'s `loadIfcModel` already builds one real
`THREE.Mesh`/`BufferGeometry` per IFC element (tagged `userData.expressID`,
confirmed by reading the loader rather than assuming) — so per-element
geometry was already addressable; the one genuinely new piece was the
geometric intersection test itself, which didn't exist anywhere in this
codebase (every existing `Box3`/raycaster use is plane-clipping, camera
framing, or pointer-picking, never element-vs-element).

**The scope decision that kept this from becoming two features**: a clash
test's "Run" just reads whatever the viewport is showing *right now* — no
separate date-sweep engine. Mode A/B/C animation already drives every
mesh's `matrixWorld` for the current timeline position, so testing "current
state" is automatically 4D-aware for free: scrub to a date, hit Run, see
clashes at that moment — matching the screenshot's own "Dynamic Clash
Detection" framing without building a second engine that samples multiple
dates across a whole schedule (a materially bigger, separate feature,
deliberately deferred rather than half-built).

**Added `three-mesh-bvh`** (pinned to `0.8.0`, not whatever `npm install`
resolves by default — `0.7.8` came back flagged deprecated-for-this-
three-version at install time, worth reading install output instead of
just checking exit code 0) rather than hand-rolling triangle intersection.

**A real correctness bug caught during design, not after**: the natural-
seeming approach — build one `MeshBVH` per element's raw local geometry,
reuse it across every pair it's tested against, and pass three-mesh-bvh a
transform matrix per pair (its own supported API) — silently breaks the
moment an element's own local space carries a non-uniform-relative-to-world
scale (a Transform panel edit, an animated Mode B/C scale keyframe): a
`bvh.closestPointToGeometry` distance measured in that element's own local
units isn't the same number as a real-world distance once local and world
scale diverge, which would make "5mm clearance" quietly mean something
else per element. Avoided by baking each mesh into *world space* before
building its BVH (`sceneClash.ts`'s `buildWorldBVH`: clone geometry,
`applyMatrix4(matrixWorld)`, *then* build the tree) and comparing two
world-space geometries with an identity transform — simpler code, and
correct regardless of any element's own scale. Rebuilt fresh (cached only
for the lifetime of one `findClashes()` call, never across runs) rather
than cached long-term, which is also what makes re-running after scrubbing
the timeline automatically correct — a moved element just gets a different
world-space bake next run, no invalidation logic needed.

**A known, documented simplification, not an oversight**: distances/
tolerances assume scene units are already metres. `loadIfcModel` keeps
each element's geometry in that IFC file's own native unit with no
metre-normalization at import time (confirmed by reading the loader, not
guessed) — a project authored in feet would need a per-model correction
(`getLengthUnitToMetres`, already used by `TransformPanel.tsx`) this
doesn't do. Called out because no *other* geometry feature in this app
(box-select, camera framing, the section box) corrects for it either — the
same longstanding assumption, just newly load-bearing for a numeric
tolerance instead of a purely visual operation. Worth a real fix if a
mixed-unit project ever makes "5mm" mean something else in practice.

Backend: two new tables (`clash_tests`, `clash_results`, migration
`a65e5d591b8f`, the usual `postgresql_nulls_not_distinct` autogenerate
noise stripped). The one non-obvious piece of backend logic — bulk-
replacing a test's results on every "Run" without wiping the review status
of clashes that still exist — got its own dedicated test
(`test_replace_results_preserves_status_for_pairs_that_still_clash`) rather
than just trusting the diff-by-natural-key logic; all 7 new tests plus the
existing 619 pass. `tsc --noEmit`/`vite build` clean. Not yet manually
checked in-browser — worth checking specifically: create a test between
two Collections with a known real overlap, confirm Run actually finds it
and Approve survives a re-run, and confirm the viewport tint shows up
(Clash Colours toggle, off by default like Variance Colours).

## 2026-07-12 (later still) — Crane-style rigging: "Set Pivot" +
## pivot-based parenting, no bones/IK

Maro wanted mechanical animation (crane base -> jib -> trolley -> hook)
and shared three Blender reference approaches: pivot-based parenting (no
bones), bone/IK armatures, and formula-driven "drivers." Talked through
the tradeoffs before touching code: bones/IK are for organic/deformable
meshes (skinning, weight painting) and this app has no vertex-skinning
system at all — a crane's parts are rigid bodies, so real three.js
scene-graph parenting is the right analog, matching how Synchro/Navisworks
rig equipment too. Drivers (e.g. a hoist cable auto-stretching with hook
height) got scoped out as a genuine follow-up, not bundled in.

Two research agents found the good news early: Mode A/B already write
pure local-space `object.position/rotation/scale` every frame
(`Viewport3D.tsx`'s `TimelinePlayback`) — real three.js parent-child
nesting composes correctly under that with **zero changes** to existing
animation logic. The one real gap Maro caught before any code was written:
rotation/scale always pivots around an object's own local `(0,0,0)`,
wherever its source file happened to place that, and this app had no tool
to move that origin without moving the geometry — asked directly rather
than assumed, and the answer ("no, I need an in-app pivot tool too")
changed the shape of the whole pass, so it shipped as two parts.

**Part A — Set Pivot** (`elementPivot.ts`): Blender's own "Origin to 3D
Cursor." The one design choice worth recording: this is its own small,
fully isolated snapshot (`userData.prePivotGeometry`/
`prePivotChildPositions`/`prePivotPosition`), deliberately *not* reusing
`elementBaseline.ts`'s own `originalGeometry`/`baselineTransform` — those
already get repurposed by other features (baking, displacement
subdivision) to mean "state before *that* operation," not "the literal
as-imported file state," and pivot logic staying fully orthogonal avoided
any risk of the two fighting over what "original" means. Always
recomputes from that one lazily-captured snapshot rather than applying an
incremental delta per call, so setting the pivot twice (or clearing it)
never drifts. Reused `PathGizmo.tsx`'s `PathAddPointCatcher` verbatim a
third time (Paths, then Annotations, now this) for click-to-pick-a-point
— it already had zero Path-specific logic in it.

A real persistence gotcha caught before it shipped: `pivot_x/y/z` are
optional (`null` = no override) but `ElementTransform`'s save endpoint
always applies the *full* payload it's sent, with no partial-patch
semantics — if the frontend only sent pivot fields when the user was
specifically editing pivot, an ordinary gizmo drag (which also calls the
same save endpoint for position) would silently overwrite a previously-set
pivot back to null. Fixed by always carrying `object.userData.pivotPoint`
forward on *every* save regardless of what was actually being edited —
tested directly (`test_pivot_fields_round_trip_and_survive_unrelated_saves`)
rather than just trusting the frontend to always remember.

**Part B — Element Parenting** (`elementRigging.ts`, `element_parent.py`):
mesh-kind only, one parent per child, upsert-repoints exactly like
`PathFollower` — reused that table's own established shape rather than
`ModelElementLink`'s reject-with-409 one, since a child rigged to a new
parent should repoint, not error (same "drag a different curve onto the
constraint" reasoning). three.js's own `Object3D.add()` keeps a
reparented child's *local* transform as-is, which visually jumps it unless
that local transform happens to already be zero relative to the new
parent — `attachPreservingWorldTransform` computes the child's current
world matrix first, reparents, then decomposes
`parent.matrixWorld⁻¹ × childWorldMatrix` back into position/quaternion/
scale (Blender's own Ctrl+P "Keep Transform").

A rigged child is deliberately never mounted via its own `<primitive>` in
`ModelObjects`' flat mount loop — it just becomes a real three.js
descendant of its parent's already-mounted Object3D, the same pattern this
file already used for IFC sub-meshes (never individually JSX'd either).
Caught one real regression from that change before it shipped: the
whole-object hide/isolate `visible` flag was previously only ever applied
via that same `<primitive visible={...}>` JSX prop, so a rigged child
silently stopped responding to Hide/Isolate the moment it left the mount
loop — fixed by setting `object.visible` directly in the same effect that
does the reparenting, not just relying on the JSX prop that no longer
applies to it.

A second real gap, caught while writing `detachToSceneRoot` (clearing a
rig relationship): `attachPreservingWorldTransform`'s own "decompose
against the new parent's matrixWorld" trick needs a *live* Object3D to
target, but a plain top-level (unrigged) object isn't mounted directly —
it's wrapped in its own `<group rotation={axisCorrectionRotation(...)}>`,
a fresh React element created new every render, not a stable reference
this module could ever hold onto. Un-rigging can't reuse the attach
function at all for that reason; `detachToSceneRoot` instead recomputes
the same decompose against that wrapper's own rotation, derived from the
same pure `axisCorrectionRotation()` call the mount loop itself uses, not
a live reference to anything.

Explicitly out of scope, not solved: Follow Path (Mode C) and rig-
parenting don't combine on the same object — Mode C's `toLocalPoint`
deliberately re-derives local position from an absolute *world*-space
point every frame, which would fight a moving parent by design. Both
FourD.tsx's own bind handlers now block the combination in either
direction with a clear inline reason, rather than trying to resolve the
interaction this pass.

Backend: `element_transforms` gained three nullable columns
(`74d904d469cd`), new `element_parents` table (`67c8a435d12f`) with a
service-level cycle check (`_validate_no_cycle`, copied from
`collection.py`'s own — same walk-up-the-chain shape, unrelated domains
that happen to need the identical check) so two rigged parts can't
endlessly parent each other. 16 new tests (pivot round-trip, upsert-
repoints, self-parent rejected, cycle rejected) plus the existing suite —
all pass. `tsc --noEmit`/`vite build` clean. Not yet manually checked in-
browser — worth checking specifically: import two simple boxes, Set Pivot
on one to a corner and confirm it now rotates around that corner, rig the
second under the first and rotate the parent to confirm the child rides
along with no jump at bind time, then keyframe the child's own Location
and confirm it now moves relative to the (already-rotating) parent.

## 2026-07-13 — Four real bugs found via actual manual testing, in one
## session: pivot picking, duplicate filenames, the Scheduling Gantt
## chart, and a material-preset crash + storage ceiling

Maro actually tested the pivot/rigging feature above, and it surfaced two
real, independent bugs immediately:

**Pivot-picking hit the gizmo, not the model.** ("pick in viewport is very
bad") — TransformControls' own move/rotate/scale handles are real,
raycastable Object3Ds sitting right on top of whatever's selected, and the
pivot-pick catcher (`PathAddPointCatcher`, reused a third time) had no
reason to know to skip them, unlike its own curve/handle meshes which are
already tagged and excluded. Fixed by tagging the gizmo itself
`userData.isPathGizmo = true` via a ref callback on `<TransformControls>` —
reuses the exact existing exclusion check, benefits Paths/Annotations
placement too (same latent bug, just less likely to be hit there).

**Duplicate filenames broke Rigging silently.** ("you enabled all my
columns" — an unrelated theory that turned out to be the real filename
issue instead) — two files both literally named `Untitled.glb` (a common
default export name) are indistinguishable everywhere this app identifies
a mesh-kind element by name: Collections, Paths, links, and now Rigging.
The Rigging panel's own "which objects can be a parent" filter excludes
whatever's currently selected by name — with two identically-named
objects, that filtered out *both*, leaving nothing to pick and no
explanation why. Real fix, not a workaround: `ImportModelDialog.tsx` now
has an editable Name field, pre-filled from the file's own name — this *is*
the element's identity going forward (`uploadModel3DFile`'s `name` param
already existed on the backend for exactly this, just never had a text
input wired to it).

**The Scheduling Gantt chart "disappeared."** Two rounds — the first fix
(capping a *dragged* pane-width value) treated the wrong variable; the
real mechanism only showed up once Maro described the actual trigger
("you enabled all my columns"): the activity-table pane's width fell
through to `undefined` (no explicit width at all) whenever it had never
been manually dragged, so with `flex-shrink: 0` on that pane, it sized
itself to fit *every enabled column's* content — and its `flex-1` Gantt
sibling was the only side left to absorb the squeeze, down to nothing. Two
real fixes together: the pane always gets a real, capped pixel width now
(dragged or not, so Gantt space is structurally protected regardless of
column count), and `overflow-x` changed from `hidden` to `auto` so extra
columns scroll within the table pane instead of being silently clipped
with no way to reach them — matching Maro's own explicit fix request
verbatim ("the activity can be scrollable if there are excess columns").
Worth remembering: the first fix attempt was plausible-sounding but wrong
because it was reasoned from the *symptom* (chart squeezed) without yet
reading the actual layout code — the second, correct fix only came from
actually reading `Scheduling.tsx`'s own flex/overflow setup, not guessing
harder at the same symptom.

**A real crash, `variant.color.copy is not a function`, clicking a
material preset.** Root cause, confirmed by reading three.js's own
`Material.js` source directly, not assumed: `Material.prototype.copy()`
(called internally by `.clone()`) does `this.userData =
JSON.parse(JSON.stringify(source.userData))`. `Viewport3D.tsx` clones a
mesh's standard material whenever a texture override/preset first applies
to one specific element — and if that material's `userData` already held
a cached Gouraud/Hidden-Line render-mode variant (a real `THREE.Material`
instance, populated automatically the first time either mode is used),
the JSON round-trip silently turned it into a plain object that still
*looks* present but is missing its prototype methods. The exact same bug
class this app already caught once for `Object3D.clone()` (`sceneClone.ts`
's own header), just not this specific call site — fixed by explicitly
deleting the two cache keys off any cloned material
(`clearClonedRenderModeVariantCache`), so the variant getters correctly
detect "no cache yet" and rebuild a real one instead of trusting a
JSON-mangled copy.

**Material Presets couldn't store real textures at all.** The crash above
led straight into the actual blocker: saving a preset with a genuine 8K
texture failed with `total size of jsonb object elements exceeds the
maximum of 268435455 bytes` — Postgres's own hard 256MB-per-JSONB-element
ceiling, and the Base Color slot's base64 data alone was ~300MB. Presets
stored every texture slot as an inline base64 `data_uri` directly in a
JSONB `config` column — fine for small images, architecturally wrong for
real ones. Confirmed via direct query *before* touching anything that
three real presets already had genuine data saved this way (`conc` ~77MB
config, `concrete dirty` ~247MB, `Metal` ~128MB) — this had to be a data
migration, not just a schema change, or that real work gets silently
destroyed. Real fix: `MaterialPresetTexture`, one row per (preset, slot),
real files on local disk via the exact same `model3d_storage.py` helpers
`Model3DFile` already uses (reused directly, not reimplemented) — the
create/update API became multipart (mirrors `model3d_files.py`'s own
upload endpoint) with a `cleared_slots` field so renaming a preset with
several large textures doesn't require re-uploading any of them. The
migration itself decodes and extracts each existing preset's embedded
`data_uri` to a real file *before* dropping the `config` column, one
preset at a time (not the whole table in memory at once, given the
confirmed sizes) — verified directly afterward, not just assumed: all 9
extracted files exist on disk with byte-for-byte matching sizes against
their new DB rows, and all three original presets (`conc`/`concrete
dirty`/`Metal`) list correctly through the new service layer.

Also surfaced and fixed along the way: both `MaterialPresetPicker.tsx`'s
save-preset error handler and its own earlier sibling were silently
discarding the real error entirely (`catch { setError('Failed to save
preset') }`) — the exact same "was silently swallowed with nothing at
all" bug class this project has hit and fixed repeatedly this session
alone; without surfacing the real status/detail, the actual Postgres
ceiling above would never have been findable from the browser at all.

Backend: 11 new/rewritten material-preset tests (multipart upload/
download round-trip, `cleared_slots` clears without touching other slots,
an omitted slot stays untouched on update, delete cascades both DB rows
and disk files) — all pass, alongside the full existing suite. Frontend
`tsc --noEmit`/`vite build` clean throughout. Not yet re-tested live in
the browser for this specific round — worth checking: pivot-pick a point
on the actual model surface (not the gizmo) and confirm it lands correctly;
import two files with the same default name, give one a distinct name in
the dialog, and confirm Rigging can see both; toggle every Scheduling
column on and confirm the Gantt chart stays fully visible and the table
scrolls instead; re-save the "conc" preset with its original 8K texture
and confirm it now succeeds where it hard-failed before.

## 2026-07-13 — IFC Schedule Wizard: a first-draft schedule generated straight from a model

**What got built:** a wizard, launched from the 4D toolbar once an IFC
model is loaded, that scans a model's structural elements (columns, beams,
slabs, footings, foundation walls) and turns them into a real, editable,
resource-loaded schedule in one step — a WBS summary per storey, a work
activity per storey+category, FS sequencing within and between storeys,
crew resources with editable productivity rates, and every element already
linked to its activity (no separate manual linking step afterward).
Researched directly against a real file first (`2018_Hospital_Structural.ifc`)
rather than assumed from docs: Revit bakes real construction data straight
into each element's own `Name` attribute (`'W-Wide Flange:W21X50:...'`,
`'Floor:6" Concrete on 3" Metal Deck:...'`) — a cheap attribute read, not a
slow property-set walk, and `web-ifc` has no bulk per-element property API
at all to fall back on anyway. Confirmed with Maro up front: productivity
rates are **editable defaults**, not invented-silently and not
blank-by-default — the wizard proposes typical rates, reviewed/adjusted
before anything commits.

**No bulk-create existed anywhere in this app.** Every Activity/
ActivityRelationship/Resource/ResourceAssignment insert was one-row-at-a-
time, and both `create_activity` and `create_relationship` individually
trigger a full CPM recompute per call — a naive loop generating a few
hundred rows would've been both slow and structurally wrong (recomputing a
still-incomplete schedule hundreds of times over). New
`schedule_bulk_generate.py` persists a whole staged payload (temp
string-ids for cross-references, resolved to real client-generated UUIDs
as each row is built) in one transaction, with the CPM/hierarchy recompute
deferred to run exactly once at the very end — same "frontend computes the
domain math, backend just persists it" split Material Presets/Clash
Detective already established.

**Two real bugs, caught by the tests written for this, not guessed:**
1. A resourced activity's cost budget came back `0.00`. Cause:
   `compute_assignment_budget` prices a crew assignment off
   `activity.duration_days`, which only gets populated by the CPM pass —
   and the cost-sync loop was running *before* that pass, pricing
   everything off a still-null duration. Fix: moved cost-sync to run after
   the final hierarchy/CPM recompute, not before.
2. A deliberately-cyclic relationship payload correctly returned a 422,
   but the activities it should have rejected turned up persisted anyway.
   Cause: the cycle check (`would_create_cycle`) does its own DB query,
   which triggers SQLAlchemy's autoflush and pushes every earlier
   `db.add()` in the batch to the database — not committed, but no longer
   just sitting safely in memory either. An explicit `db.rollback()` on
   the exception path fixed the underlying leak but broke something
   subtler: this app's own test fixtures share *one* database session
   across a whole test (so `project`/`live_schedule_period` stay valid
   across multiple requests), and a rollback expires every ORM object in
   that shared session, not just the ones this request touched — a later
   fixture access in the same test then tried to silently refetch from the
   database outside of an async context and crashed. Real fix: validate
   *everything* (structure, temp-id references, and relationship cycles,
   the last via an in-memory graph check against relationships fetched
   once up front) **before a single `db.add()` happens**, so a rejected
   batch never touches the session at all — no autoflush, no rollback, no
   expired fixtures, and a cleaner story than "roll back cleanly" anyway
   ("never start" beats "start and undo").

**A dynamic-import convention nearly got broken.** `ifcModel.ts` (which
pulls in `web-ifc`, a large WASM-adjacent library) has always been kept
out of the main JS bundle by being dynamic-`import()`ed everywhere it's
used, never imported at the top of a file. The new
`ifcScheduleExtraction.ts` initially imported it statically for
convenience — `vite build` caught it immediately with a real warning
("dynamically imported ... but also statically imported ... will not move
module into another chunk"), and the main bundle nearly doubled in size
(6.87MB) as a result. Fixed by switching to a type-only import
(`import type`, erased at compile time) plus a dynamic `import('./ifcModel')`
inside the one async function that actually needs it — same idiom
`FourD.tsx`/`IfcDataPanel.tsx` already use. Worth remembering: `tsc
--noEmit` alone wouldn't have caught this at all (types were correct
either way) — only an actual production build surfaces bundle-splitting
regressions.

**Verified, not just written:** backend — 8 new tests plus the two fixes
above, full suite 647/647 passing (was 639 before this feature). Frontend
— `tsc --noEmit` and `vite build` both clean, and the bundle-splitting fix
confirmed by rebuilding and seeing `ifcModel.ts` back in its own separate
chunk. Extraction counts checked directly against the real reference file
via a raw STEP-format grep (not run in a browser, since none is available
here): 15 footings, 249 columns, 2011 beams, 612 slabs, 28 foundation
walls, 17 storeys — exactly matching what the wizard's own bulk per-type
queries would return. **Not yet tested live in an actual browser** — still
worth doing before relying on this: open the reference file, run the
wizard end to end, confirm the Rates & Crews step recomputes durations
live as a rate is edited, and confirm Generate produces a schedule in the
Scheduling module with correct WBS nesting and the new activities already
linked to their IFC elements with no extra manual step.

**New session: scoped, then built, the first slice of the Controls
Dashboard — the module the app's `/dashboard` route had been a placeholder
for since the very first version of `App.tsx`.** Started with the
prototype (`prosota-pmo_7.html`'s dashboard view: Overview / Baseline
Comparison / AI Suggestions tabs) and the product vision doc, and wrote
`CONTROLS_DASHBOARD_MODULE_PLAN.md` in the private docs repo comparing
what the prototype specified against what the app can actually support
today. The most useful finding wasn't about the Overview tab at all — it
was that the *Baseline Comparison* tab's Risk/Cost/ICD columns can't
really be built yet, because only Scheduling has a real "freeze a
snapshot, compare against it later" mechanism (`schedule_baseline.py`);
Risk and ICD have no baseline fields whatsoever, and Cost's only
baseline-shaped field (`rev_a_baseline`) is a single one-off reference
number, not a repeatable snapshot. Flagged that honestly as its own
future phase rather than quietly faking it, and Maro picked the sensible
split: build the Overview tab now (Phase 1a, real data, no AI), leave
Baseline Comparison for later once that snapshot gap is actually closed.

Two design questions came up while scoping Phase 1a, and both got
resolved by checking what the app already does rather than inventing
something new. First: how should "Schedule Performance" bucket activities
into On-Time/At-Risk/Delayed? Maro's answer added real scope beyond a
simple three-way split — he wanted the ability to toggle "critical path
only" and to scope the whole view down to one of the named sub-projects
the Sub-Project Float feature already supports. That turned out to fit
the existing data exactly: `is_critical`/`sub_is_critical` and
`total_float_hours`/`sub_total_float_hours` already exist side by side on
every `Activity` specifically for this master-vs-scoped-branch
distinction, and `activity.py`'s own `_subtree_ids` helper (already used
by the DCMA quality-check subproject scoping) does the branch-filtering —
no new backend concept needed, just wiring up what was already there.

Second, harder one: how should "Risk Overview" turn each risk's
probability/impact into a High/Medium/Low count? Asked the obvious
PMBOK-thirds question first, and Maro pushed back with a screenshot of
the Risk module's own "Criteria & Thresholds" screen — "we have this dont
we?" He was right to ask, though the real answer was more precise than
the screenshot: that screen holds the project-*editable* 5-level
probability/impact bands, but the actual banding already drawn on screen
for every individual risk lives in `HeatMatrix.tsx`'s own
`bandOf`/`cellColor` functions, which use a fixed even-fifths split (not
the editable criteria table) and colour a risk's position on a 5x5 grid
into a 5-tier palette. Mirrored that exact formula server-side
(`floor(value*5)` per axis, severity = the two bands added together,
collapsed from 5 colour tiers into 3 counts) so the new dashboard panel
can never silently disagree with what the Risk module already shows for
the same risk.

Built Phase 1a itself: a new read-only `GET /api/v1/dashboard/overview`
endpoint aggregating Activity/Risk/CostElement/IcdItem — no new database
tables at all, since every figure it needs already exists somewhere.
Schedule SPI reuses Cost Plan's own `rollup_evm_from_totals` (summing
PV/EV across schedule-linked cost elements) rather than a second,
independently-invented formula — same "leave it blank rather than show a
fake number" rule as everywhere else once no schedule-linked elements
exist yet. New `frontend/src/modules/dashboard/Dashboard.tsx` fills in
the `/dashboard` placeholder: KPI strip, Schedule Performance bars (with
the critical-only toggle and sub-project dropdown), Milestone Timeline,
Top 5 Risks (click-through to the Risk Register), Risk Overview, and a
Risk Exposure bar chart using `recharts` — a dependency that was already
installed but had never actually been used anywhere in the app until
now.

8 new backend tests (bucketing logic, the sub-project scoping switch, the
critical-only toggle, the risk-banding boundaries, KPI counts), full
suite 715/715 passing (previously 707) — every existing test still green,
nothing broken by the new code. Frontend `tsc --noEmit` clean. Not yet
tried in an actual browser (no browser available in this environment) —
that's the one thing still needed before this gets committed, per the
usual rule of not saving work until Maro's actually seen it work.

**Same session, continued: "carry on with next phases" — Phase 1b
(Baseline Comparison) built end to end, plus a "Generate ICD" feature
requested along the way, both landed after several real rounds of
feedback.** Phase 1b needed Risk/Cost/ICD to each gain a "freeze a
snapshot, compare later" capability the way Scheduling already has via
`ScheduleBaseline`. Talked the actual design through with Maro rather
than picking one myself: each module keeps its own independent baseline
(new `RiskBaseline`/`CostBaseline`/`IcdBaseline` tables, each mirroring
`ScheduleBaseline`'s own shape exactly — this app has never used a
generic JSON-blob snapshot anywhere, and these don't start that), *plus*
a new `BaselineSet` that ties one of each together under a shared name
("Contract Baseline") so the Dashboard can compare "everything as it
stood at X" in one pick — supporting both a one-click "capture all four
now" action and manually linking an already-existing standalone baseline
into a set afterward, per Maro's own two real workflows. New
`GET /api/v1/dashboard/baseline-comparison` computes real deltas across
all four modules — Cost's BAC/CPI/EAC recomputed at both the snapshot's
own resolved bac/ac/pct_complete and today's, through the exact same
`rollup_evm_from_totals` formula every other EVM figure in this app
already goes through, never a second one.

Maro asked for "generate icd in that module as well," extending the same
schedule -> resources -> cost -> risk pipeline `riskGeneration.ts` already
established. Real domain question worth getting right rather than
copy-pasting the risk generator: an Issue is a problem that's already
happened, a Change is a modification actually requested — there's nothing
legitimate to pre-populate for either, unlike a Risk (uncertain future
event) or a Decision (something you can genuinely see coming — "confirm
the facade system" tied to a long-lead package). Shipped Decisions-only
first; Maro then explicitly asked for Issue/Change placeholders too, and
a second short discussion landed on the right shape for those — a
discipline-level "watch-flag" with no real trigger date (unlike a
Decision's real `required_by`), clearly labelled as a generated
placeholder to review or dismiss, never presented as something that
actually happened. Also built this as a genuine *rescan*, not
`risk_bulk_generate.py`'s one-shot dedupe-and-freeze: re-running it after
the schedule moves only refreshes the items whose own discipline actually
shifted (per Maro: "it doesn't have to change all items just onces
impacted"), and every generated item gets real `record_links` edges to
the activities it gates — laying real groundwork for the cross-module
causal tracing in the Baseline Analysis prototype (an Issue driving a
Risk, driving schedule slip, driving a Change, pending a Decision)
without building the AI narrative itself, which stays a deliberately
deferred later phase.

Four rounds of real, specific feedback after the first working version,
each one a genuine fix rather than a matter of taste:
1. **Milestone Timeline "single line is stupid."** With only two
   milestones, a track that only spans between the milestones themselves
   reduces to a bare line. Fixed by adding real evenly-spaced calendar
   tick marks (a genuine time scale) below the axis, independent of how
   many milestones exist, with milestones themselves above it.
2. **Delta colours were backwards for cost and risk.** A literal
   "positive is green" rule is wrong wherever growth is bad news — a
   growing budget or a worsening risk rating are never good, even though
   a rising SPI/CPI is. Added a `higherIsBetter` flag per metric instead
   of one universal rule, and fixed the call sites that had it backwards
   (BAC, EAC, risk rating).
3. **Schedule SPI, added to the Baseline Comparison's Schedule tab.**
   Genuinely harder than it sounds: SPI is a cost-side figure (PV/EV), not
   a pure schedule one, so computing it "at baseline time" needed
   cross-referencing the *sibling* `CostBaseline`'s own snapshot bac/pct_
   complete against the *sibling* `ScheduleBaseline`'s own snapshot
   start/finish — two different modules' baselines, matched by
   `linked_activity_id`, run through the exact same `_schedule_evm`
   formula Cost Plan's live SPI already uses. None on either side when the
   underlying schedule-linked cost data isn't there, never a guessed
   number.
4. **"I don't need to see 0 variances" — then "but an added/removed item
   should still show."** First pass filtered every comparison table down
   to only rows that actually moved, which accidentally hid *added* items
   too (a null baseline reads as "no delta" if you're not careful). Real
   second bug hiding underneath: the Cost/ICD summary *totals* themselves
   had been quietly under-counting all along, only ever summing items
   that existed at baseline time — an added cost element's BAC or an added
   issue's open status never rolled into "current" at all. Fixed both:
   every comparison function now also surfaces live records with no
   baseline snapshot (shown as "(new) £20,000" rather than a blank), and
   the aggregate totals sum over every live record, not just previously-
   snapshotted ones.

742 backend tests passing throughout (up from 715), full suite re-run
clean after every round, `tsc --noEmit` clean throughout. Committed this
time — Maro tried it in the browser across several rounds and said "good
enough, carry on" each time, satisfying the usual don't-commit-until-
verified rule. The commit also swept in a batch of older, already-
finished-but-uncommitted work from earlier in the session (the 4D Measure
tool, BOQ delete-all/print, Risk/Cost bulk generation, section box
rotation) — asked Maro explicitly whether to keep that separate or bundle
it in, since none of it had been touched or re-verified in this
continuation; he chose one combined commit.

---

## 2026-07-20 — Controls Dashboard becomes a real widget library; Camera Views learn to remember more than the camera

**Part 1: from six fixed panels to a PowerBI-style canvas.** The Controls
Dashboard's Overview tab used to be six hard-coded panels in a fixed
layout. Maro wanted it to become a free canvas instead — add, remove,
resize, and drag widgets anywhere, save named layouts, like PowerBI. The
backend reused the exact "named saved layout, one active per project"
pattern the 4D module's own dock layout already had (`DashboardLayout`
mirrors `DockLayout`). The frontend grid went through three real
iterations before landing: first the `react-grid-layout` npm package, then
a patched version of it, both of which turned out to have a width-tracking
bug that never resolved to a real number — rather than keep chasing an
opaque bug in a brand-new major version of someone else's library with no
way to watch it run live, the library was dropped entirely in favour of a
small, fully self-written grid (own pixel math, own drag/resize via
mousedown/mousemove/mouseup, same pattern the 4D module's own split-pane
resizing already used). Confirmed working in the browser before anything
else got built on top of it.

**Part 2: a reference-driven gap analysis, then ~45 new widgets in a day.**
Once the canvas itself was solid, the question became "what widgets should
actually live in it?" Maro shared screenshots of two real commercial
tools — a Primavera-style EVM/resourcing dashboard and a BEXEL Manager 5D
BIM report suite — and the ask was to cross-check everything in them
against what Prosota could already do. That produced a genuinely useful
split: some things were **quick wins** (a DCMA 14-point quality score and a
Clash Detective summary were both real, fully-built, fully-tested backend
modules that had simply never been surfaced on a dashboard before — pure
reuse, zero new logic), some were **real but bounded gaps** (a resource's
true "actual" cost needs a new join; a Camera View gallery needed a
thumbnail feature that didn't exist yet), and some were **genuinely
blocked** (a live, PowerBI-style resource-histogram-by-week needs
real values captured repeatedly over time, which is a "needs real usage,"
not a "write more code," problem — same root issue as the S-curve gap from
the baseline-comparison work). Sorting the reference material into "just
reuse this," "build this, it's bounded," and "this needs a decision or
more historical data first" turned an overwhelming wishlist into eight
concrete, shippable batches — Schedule, Risk, Cost, Resources,
Issues/Changes/Decisions, then a "quick wins" batch, then Camera
Views/4D Video, then a final round of Look-Ahead Planner/Mitigation
Actions/Risk Ageing/a templated "AI narrative." Every batch followed the
same shape: one shared backend fetch per module (schedule_activities,
risks, cost_elements, ...) that many small frontend widgets all read from
client-side, rather than one bespoke query per widget — and every batch
got the same verification pass (new backend tests, full suite, `tsc`,
build) before moving to the next.

One nice discovery along the way: an "AI Narrative" widget in the
reference material — sentences like "Mechanical: 2% complete, behind plan"
— turned out to just be templated string formatting over numbers already
being computed anyway, not a real model call at all. That's a genuinely
different, much cheaper thing than the real "AI Insight Generator" already
planned for later (which does need a real LLM), and it shipped the same
day as one of the cheap quick wins.

**Part 3: Camera Views learn to remember the whole scene, not just the
angle.** The existing Camera View feature (save an orbit angle, click to
jump back) only ever stored position/target. Maro's ask: isolate just the
columns, click a clash result (which already selects and red-tints the
pair), add an annotation, save the view — then after resetting everything
to "show all," clicking that saved view should bring back the isolation
exactly, not just the camera angle. Investigation showed the isolation/
hidden-element machinery, the clash-selection behaviour, and a snapshot
mechanism (the existing "Capture" button) already existed — this was
"capture and restore more of what's already there," not inventing a new
interaction. A saved view now also stores which elements were isolated,
which IFC model that isolation belonged to, whether clash colouring was
on, and a PNG thumbnail. The thumbnail turned into its own small lesson:
the plan started out mirroring `Model3DFile`'s disk-storage pattern (built
for multi-hundred-MB IFC files), but a closer look at the existing
codebase found `ProjectLetterhead.logo_data_url` — a small image already
stored as a base64 string directly in a database column, because a logo
(like a thumbnail) is nowhere near IFC-file scale. Following that existing
precedent instead cut out an entire storage subsystem and two new API
endpoints that would have been unnecessary complexity.

The same reasoning extended to 4D video: Export Video already recorded a
timeline animation to a downloadable `.webm`, but never stored it
anywhere — so "pick one of the videos we've captured" needed a small new
`FourDVideo` table (this time genuinely disk-stored, since a video really
is large enough to justify it) alongside the existing local download,
which was left completely unchanged.

One real, subtle bug surfaced by Maro along the way, unrelated to any of
the above: after a while, the 4D module would show four copies of the same
single IFC file. A direct database check ruled out duplicate rows in one
query — only one row existed. So the duplication was happening entirely in
memory, on the frontend. The actual cause: React's Strict Mode
(deliberately enabled in this app specifically to catch bugs like this
one) runs every effect twice in development to catch missing cleanup, and
the effect that restores saved IFC files on page load only set a
`cancelled` flag in its cleanup — checked *between* files in its loop, not
*during* one file's own slow parse. A file already mid-load when Strict
Mode's synthetic cleanup fired finished anyway, and the second (real)
invocation restored everything again from scratch, doubling it up. Fixed
with the standard pattern for exactly this situation: a ref (not state)
set synchronously before the very first `await`, so any further
invocation for the same project becomes a guaranteed no-op no matter how
many times React happens to fire the effect — while still correctly
re-running if the user genuinely switches to a different project and back.

Two smaller test-authoring lessons repeated themselves this session,
worth remembering: (1) a computed field manually set via a test helper
must actually be the right *type* (`Decimal`, not a string that merely
looks like one) — a string slipped through silently until a genuinely new
code path (the DCMA quality check) tried to do real arithmetic on it; (2)
manually setting a schedule-computed field (like `start`) has to happen
*after* any API call that triggers a real CPM recompute (like creating a
relationship), never before — otherwise the recompute silently overwrites
the very value the test just set.

By the end of the day: roughly 45 new dashboard widgets across every
module, a fully rewritten Camera View feature that captures real scene
context instead of just a camera angle, a new video-persistence feature,
and two real bugs (one pre-existing, one from earlier in the same
session) fixed along the way. Full backend suite green throughout, `tsc`
and the production build clean after every batch, and every 4D-touching
change confirmed by Maro directly in the browser before moving on.

---

## 2026-07-20 (continued) — Prosota reaches v1; a full optimization pass

With the Controls Dashboard and Camera Views/4D Video work done, Maro
called this v1 and asked for a proper speed-and-scale pass: review the
code, find the waste, make it built to scale. Rather than guess at what
"probably needs optimizing," this ran as a real audit first — two
background research passes (one over backend query patterns, one over
frontend bundle size and runtime behaviour) plus a first-hand look at the
dashboard code from earlier in the session — and only started changing
anything once there was a concrete, evidence-backed list to work from.
That list turned into a plan, reviewed and approved before any of it was
touched, then executed in priority order.

**The single biggest, safest finding: this database had no indexes at
all.** Not "some missing" — a search for every column marked as
indexed across every table came back with zero results, out of 103
foreign-key columns. Postgres never indexes a foreign key automatically
(unlike some databases), so every single query filtering by "which
project" or "which period" — which is nearly every query this app ever
runs — was scanning the whole table. Adding an index doesn't change what
a query returns, only how fast it runs, which made this the rare kind of
fix that's both the highest-impact and the lowest-risk available: a
small script added the missing column everywhere it was needed (skipping
columns that already had a unique constraint, which already implies an
index), one migration, one clean run of the full test suite.

**A confirmed regression, not a new suggestion.** The 4D viewport had a
real, deliberate performance fix built earlier in the project's life: a
check that skips an expensive per-mesh pass (texture, shading, colour)
unless the actual 3D scene really changed, built specifically because a
model with over 5,000 elements was struggling. That check works by
comparing object references — "is this literally the same object as last
time, or a new one?" — and the object it was checking had quietly started
being rebuilt from scratch on every single render of the page, for
reasons completely unrelated to the 3D scene itself (typing in a field,
opening a side panel). The check always saw "a new object," always
assumed something real had changed, and the expensive pass ran constantly
without anyone asking it to. The fix was one line — wrapping that object
in React's `useMemo`, which only rebuilds it when its real inputs
change — but finding it required actually reading what the earlier fix's
own comments said it depended on, not just profiling for something slow.

**The 4D module was loading for everyone, whether they used it or not.**
The 4D viewer — a genuinely heavy piece of software (a full 3D engine plus
IFC file parsing) — was built into the very first thing every user's
browser downloaded, and it started fetching its own data (saved camera
views, clash tests, measurements, and about twenty other things) the
moment a project was selected, regardless of whether that user ever
opened the 4D tab at all. Fixed in two parts: the whole module now only
loads its code the first time someone actually navigates to it (a
one-line change using a standard React technique, `lazy` loading), and
its own data only starts fetching from that same first visit onward too.
Confirmed with a real production build: the main bundle almost everyone
downloads dropped by about 200KB (compressed), and the 4D module's own
~700KB became something only paid for by people who actually use it.

**A dashboard dragging a widget around was recalculating every other
widget's numbers, dozens of times a second.** Moving or resizing one
widget on the Controls Dashboard was updating on every single pixel of
mouse movement with no throttling, and every other widget on the board
was recalculating its own data (sorting lists, filtering tables) on every
one of those updates, even though nothing about their own data had
changed. Fixed with two standard, well-known techniques: capping the
update to once per screen refresh (a browser API called
`requestAnimationFrame`, already used elsewhere for smooth animation) and
wrapping the widgets in React's `memo`, which skips re-running a
component's own work when nothing it actually depends on has changed.

**A handful of real "doing the same thing over and over when once would
do" bugs**, the kind that are invisible with a handful of test rows but
add up fast at real scale: generating a schedule from an IFC file, a
batch of cost/risk/issue items, or importing a P6 file was numbering each
new item one at a time — a database round-trip *per item* just to work
out its reference number — instead of working out the whole batch's
numbers in one go and then just counting up locally. Deleting a whole
branch of a schedule was cleaning up its linked costs one activity at a
time instead of once for the whole branch. And a dashboard widget
computing schedule quality (DCMA's 14-point check) was independently
re-fetching the entire schedule from the database, even though the
dashboard had already fetched that exact same data moments earlier for
its own use — now it reuses what's already there.

Every one of these changes was checked against the existing test suite
(769 backend tests, unchanged pass count throughout — these were all
"do the same thing, just not wastefully" changes, not new behaviour) plus
`tsc` and a real production build after each stage. The frontend changes
still need Maro's own hands-on check in the browser — dragging a
dashboard widget, opening the 4D module for the first time in a session —
since none of this can be seen from the code alone.

## 2026-07-21 — Chasing "still slow" on the 4D timeline to its real cause, then a Baseline Manager for the rest of the app

Picked back up on the 4D performance work from the previous session's
optimization pass. The batching fix that had just landed (every element's
geometry consolidated into one shared draw-call-efficient object, not
just repeated shapes) was the right fix for *orbiting/viewing* a big
model — but Maro reported "still slow" on the animation timeline itself,
and, fairly, pushed back: how do we actually know the fix is even running
against the model being tested, rather than some stale build or cached
state? That was a good question to take seriously rather than wave away.
The answer turned out to be provable, not just arguable — a one-line
diagnostic added to the model loader that prints, per file, exactly how
many placements ended up batched vs not. Tested against the real 6-file
combined-discipline reference set, it confirmed 100% batching, zero stale
anything — real, hard evidence instead of reassurance.

**Which meant the remaining slowness had to be something else entirely,
and it was two somethings, both real.** First, the code that figures out
"which scheduled activity is currently controlling this element's
animation" was re-parsing the same date strings and re-sorting a small
array from scratch for every single linked element, every single frame
the clock moved — which, during actual playback, is every frame. At real
schedule scale (tens of thousands of linked elements) that's a genuinely
large amount of repeated, unnecessary work landing 60 times a second.
Fixed by parsing each date once, when the link is first set up, instead
of over and over during playback.

**The second one was the real story, though, and it was never in the 3D
code at all.** The "Animation Timeline" panel's own actor list — the
scrollable list of every animated object with its own sub-track, sitting
right underneath the 3D viewport — was rebuilding itself from scratch,
checking every element against every scheduled link one at a time,
*every single animation frame*, because nothing was stopping it from
re-rendering just because the clock ticked. That's a browser-choking
amount of repeated work happening on the exact same single thread that
also has to run the 3D engine — which is exactly why the symptom looked
like "the 3D view freezes on an empty scene, jumps to a fully-built one,
then jumps back to empty, with no motion in between": the browser wasn't
failing to animate, it was mostly frozen doing that list's own unrelated
math, only occasionally free to actually paint a frame. Once that list
was taught to only rebuild when its underlying data actually changes
(not every clock tick), and to do that rebuild efficiently instead of
checking every element against every link one at a time, playback went
from broken to smooth. Confirmed by Maro directly in the browser against
the real reference model — first genuinely "seamless" report of this
session's whole performance thread.

Also trimmed that same actor list down per Maro's own observation: it was
showing one row per individual schedule-linked model element — thousands
of them on a real project — even though those rows can never actually be
edited from there (that kind of link is deliberately read-only in this
view; editing it lives elsewhere) and the same information is already
available from the Activities/Gantt view. Removing that whole category of
row both matched how Maro actually wants to work and further shrank the
list's own cost, since it had been the overwhelming majority of what was
in it.

**Two more real, separate optimizations followed the same evidence-first
pattern.** A small piece of the actor list (the coloured bar showing a
linked Activity's own dates) was rebuilding its own lookup tables from
the *entire* project's activities and animation profiles every time any
single row of the list rendered — moved to build those lookups once for
the whole list instead. And a much bigger, unrelated finding: only the 4D
module had ever been set up to load its own code on-demand (from an
earlier session) — Scheduling, the Dashboard, Risk Register, Cost Plan,
and the ICD Tracker were all still being downloaded together, upfront, by
every single user on their very first visit, regardless of which one (if
any) they actually opened. Extending that same on-demand-loading pattern
to all five cut the very first, unavoidable download from about 3.1MB
down to about 460KB — before anyone's even chosen which part of the app
they want to work in.

**Then a smaller, product-shaped piece of work: Risk, Cost, and ICD each
got their own Baseline Manager**, the same "capture a named, dated
snapshot, see the history, delete an old one" tool Scheduling already
had. The backend side of this had actually already been built months
earlier, as part of the Controls Dashboard's own baseline-comparison
feature — Risk, Cost, and ICD baselines could already be captured and
compared, just only in bulk from the Dashboard, with no way to manage
them from inside their own modules. One new, shared component (rather
than three separate near-identical copies, since the three modules'
underlying data shapes turned out to be genuinely identical) closed that
gap simply, reusing real backend work that had been sitting unused.

**Finally, a real question about the actual authoring workflow: does this
app need Revit files directly, or does it need IFC?** It needs IFC —
there's no reader for Revit's own native file format here, nor a
realistic open one anywhere. The useful part of the answer was pinning
down the *right* export settings from Revit, checked directly against
what this app's own code actually reads rather than generic advice: plain
IFC (not the XML or zipped variants, which the parser used here can't
open at all), Revit's "Export base quantities" turned on (without it, the
app can only guess an element's area from its rough bounding box instead
of reading Revit's own real figures — confirmed as a real, present gap by
checking the actual reference files in this project, none of which had
it enabled), and "Keep Tessellated Geometry as Triangulation" turned on
(this one explains a whole category of red console warnings seen
throughout this session's own real-file testing — without it, the app has
to do its own triangle-conversion work on raw exported solid geometry,
and errors on some of it; Revit doing that conversion itself at export
time sidesteps the whole problem). Written directly into the code next to
the exact logic each setting affects, and into the Import button's own
on-hover help, so this doesn't stay something only remembered from a
chat.

## 2026-07-22 — A real Hotel model, a real cycle, and a real animation regression (with one real mistake along the way)

Picked back up 4D testing against a genuinely large real file this time
(Snowdon Towers Sample Structural.ifc, and separately a 159MB real Hotel
export) instead of small test models, which surfaced several real bugs
too rare to hit on anything smaller.

**Shadow/AO polish first.** A hard diagonal band across a flat wall face
("shouldn't be there at all," per Maro) turned out to be shadow acne — the
directional light's fixed `shadow-bias` had been tuned against a much
larger real building, so on a smaller model the same bias became too
small a fraction of the shadow camera's own depth precision. Switched to
`shadow-normalBias`, scaled to `modelRadius` the same way the frustum
already is, so it stays correct regardless of model scale. Separately,
N8AO's ambient-occlusion contact ring around close-set objects read as an
unrealistic hard halo at its old intensity (2) — dropped to 0.8, confirmed
live it now reads as a soft, physically-plausible occlusion instead.

**A real circular-dependency rejection on Generate Schedule**, the fourth
distinct shape this exact bug has taken (three earlier ones already
patched individually, per this file's own July 17 entries) — this time
from a storey with no structural category at all, whose handoff-chain
fallback anchor landed on an activity downstream of the same storey's own
facade activity, closing a loop back through the global "Structure
Complete" gate. Rather than patch a fifth shape, `scheduleGeneration.ts`
now guarantees the generator's *output* can never cycle at all: every
activity gets ranked by a real topological sort, ties (and any actual
cycle) broken by the generator's own deterministic default order, and only
edges consistent with that final ranking survive. A structural guarantee,
not another special case — confirmed against the real 159MB Hotel file,
which now generates successfully every time.

**A 1,570-day activity duration**, also on that real Hotel file, chased
through two wrong turns before the real answer: first assumed a missing
unit conversion on the real Qto data and "fixed" it by applying
`toMetres²` — which was backwards, and confirmed live to shrink a real
~95m² footing down to 0.0000955 m². Reverted, then found the actual cause
with a live diagnostic against the real file: elements literally named
"Floor:000-ASPHALT ROAD" and "Floor:000-GREEN AREA" — site/landscape work
modeled with Revit's Floor tool — export as plain IfcSlab, the same type a
real building floor slab uses, and were getting swept into "Slabs"
alongside genuine footings. Fixed at the actual source (a name-keyword
re-bucket into Site & Landscaping, same pattern already used for curtain
walls), plus a permanent outlier-quantity clamp as backstop so no future
export's naming quirk can produce another absurd duration, per Maro's own
explicit ask.

**The model silently failing to auto-restore on reload** — a real
StrictMode regression: a ref-guard added the day before (to stop React 18
dev-mode's double-invoke from restoring the same file twice) meant the
*surviving* invocation of the restore effect could never start at all,
since the ref was already claimed by the one StrictMode was about to
cancel. Every restore's real work belonged to the invocation that got
thrown away. Fixed by checking the ref's own live value at each step
instead of a plain per-invocation cancelled flag — survives the
StrictMode remount transparently, still correctly abandons stale work on
a real project switch.

**The most involved fix: clicking a schedule-linked element while
animated permanently stopped it following the schedule**, "even though i
click away," per Maro's own real repro. Root cause, confirmed via live
diagnostics rather than assumed: a click materializes that one element out
of the shared batched mesh into its own individual mesh, but the only
thing that ever decides what drives an element's schedule-based
visibility — a `resolve()` effect in TimelinePlayback — has no dependency
that fires on a mid-session materialization, so the newly-individual mesh
never gets an entry anywhere and nothing touches it again. **First fix
attempt was wrong and shipped anyway**: re-running that whole resolve()
effect on every click technically closed the gap but caused a real
regression Maro caught immediately — every click started hiding the rest
of the model, reading as an accidental Isolate. Reverted outright rather
than chase why. The real fix is surgical instead: a small, separate effect
that migrates *only* the one clicked element from the batch's
already-resolved animation data into its own proper individual entry — an
O(1) lookup, not a model-wide re-index — leaving the expensive full
resolve untouched. Verified correctly this time with real instrumentation
(not just code reading) against the actual failure case before shipping:
confirmed the fix work genuinely, then found the "still looks broken"
follow-up screenshots were themselves stale HMR state from a very long
single dev session, not a flaw in the fix — confirmed clean on a real hard
reload.

**Also shipped**: a "3D Elements" count + "Browse Elements" dropdown
column pair in Scheduling (per Maro's own ask), which surfaced a real,
separate bug on the way — `ModelElementLink.element_label` for
schedule-generated links had always stored the *activity's* name on every
linked element instead of the element's own name, contradicting that
field's own documented contract. Threaded a real per-element label
through the generation pipeline so the new Browse column actually shows
distinct, useful names. And a real 404 spam on every transform edit
(dragging/rotating an object), caused by a `model3d_file_id` whose row had
silently never made it to the database (a large upload abandoned by a
reload mid-transfer) — self-heals the same way an earlier Section Box fix
already proved out, and now surfaces a real, visible error instead of
silently losing the edit with nothing but a console log nobody would ever
see.

**The honest lesson of the night**: the animation-materialize regression
happened because a plausible-sounding fix went out without checking it
against a real animated model first, breaking the same discipline that
caught every one of the *other* bugs above (Snowdon/Hotel real-file
testing, live diagnostics before believing a hypothesis). Caught it fast
because Maro was testing live and said so immediately — but the fix
process that actually worked, every single time tonight, was: reproduce
for real, instrument for real, read the real evidence, *then* fix.

## 2026-07-22 (continued) — Two "still broken" reports that turned out to
be the dev server, not the code

Maro came back after the commit above with two fresh reports against the
same shipped fix: the click-detaches-from-animation bug "still" happening
("we never had this problem before"), and a separate one — Deselect All
leaving the blue selection tint stuck on elements. Both looked real on
first look: a screenshot of the detach bug, and a live repro (select an
element, nudge the timeline's date, Deselect All, tint still there).

Neither survived a genuinely clean test. The tell was in the browser
console: `[MIGRATE DIAG]`/`[FRAME DIAG]`/`[VIS DIAG]` log lines were still
firing — the exact diagnostic instrumentation confirmed removed from disk
before the last commit (`grep -n DIAG` on the real file: no matches). The
running Vite dev server had been up the entire session and was still
serving an old in-memory build from *before* that removal — a hard browser
reload doesn't help here, since Vite's own dev-server process, not just
the browser, was the thing holding stale state. Killed and restarted the
Vite process itself, hard-reloaded the tab, and confirmed via fresh
console output that the served code now matched disk exactly (no DIAG
lines, clean load).

Against that genuinely clean server, neither bug reproduced — not once,
across every shape tried: select-and-scrub-back while still selected,
select-then-Deselect-All-then-scrub, select-then-replace-selection,
select-all/deselect-all with a date change in between, and a full Play
run through several schedule transitions before jumping back. Used
Generate Schedule's "Scan Model" option against the Snowdon file to get a
real 1,370-element linked schedule for this, since the project had no
animated actors at all going in.

**The actual lesson, sharpened rather than new**: this session already
had one "stale HMR state looked like a bug" moment (the entry above) and
still got fooled by the same failure mode from one layer further down —
a long-lived dev *server* process, not just a long-lived browser tab, can
serve code that no longer matches disk. `grep`-ing the real file for the
suspect instrumentation, and seeing it still firing in the console, is
what actually exposed it — not the screenshot, not the repro that
"worked" once. Restarting the dev server (not just reloading the page)
needs to be step one whenever a fix that was shipped and verified earlier
in a long session starts "still" failing later in that same session.

**Correction, later the same day**: the entry above was wrong to close the
book on this as "neither bug reproduced." Maro came back with a much
sharper, angrier repro against the real "2018_Hospital_Structural.ifc"
project (not the Snowdon test file): select any schedule-linked element,
deselect it, scrub the timeline back to before its activity starts — it
stays fully visible forever. Live testing (after also fixing an
unrelated self-inflicted bug: temporary diagnostic code that shadowed the
global `window` inside Mode A's per-link loop, which has its own local
`const window = ...`, throwing `ReferenceError` on every call and
silently aborting `resolve()` — renamed to `globalThis` in the
instrumentation, not the app code) isolated the real, still-live root
cause: `ensureMaterialized`/`materializeAll` (`elementBatching.ts`) pull an
element out of the shared `THREE.BatchedMesh` into a plain
`THREE.Mesh`, which defaults to `.visible = true` — nothing about that
call path ever applies the element's actual schedule state. A single
click was already covered by an earlier fix (`selectedExpressId`'s own
surgical migration effect in `TimelinePlayback`), but **Select All**
(`handleSelectAllClick`'s own `materializeAll()` call, Viewport3D.tsx) had
no equivalent: it doesn't change any of `resolve()`'s own dependencies, so
none of the freshly-materialized meshes ever got a `ResolvedTimelineTarget`
at all, individually or in bulk — they simply stayed stuck at
`visible = true` for the rest of the session, immune to further date
scrubs. Confirmed via a clean fresh-load A/B test (empty, correct, before
Select All; the entire building fully visible, wrong, immediately after)
on the real Hospital file.

**The fix**: a new `materializeVersion` counter, bumped by
`handleSelectAllClick` after its `materializeAll()` call and added to
`resolve()`'s own dependency array — deliberately *not* the same shape as
the earlier `selectedExpressId` fix (that one was rejected as a `resolve()`
dependency because it fired, and re-derived the *entire* model, on every
single click). Select All is already a deliberate, expensive, occasional
bulk action, so triggering one full re-derive in response to it is
proportionate rather than a hot-path regression. Verified live, twice, on
the real Hospital project: Select-All-then-deselect-then-scrub-to-day-one
and single-click-then-deselect-then-scrub-to-day-one both now correctly
hide everything, and scrubbing forward again still correctly rebuilds.

**The actual lesson**: a live, angry, specific repro against real data
outranks an earlier "couldn't reproduce it" — the dev-server staleness
above was real and worth fixing, but it wasn't the *only* thing wrong, and
declaring the investigation closed after fixing just that one layer left
the real bug live for the rest of the day. Also: don't let temporary
debug instrumentation use bare `window` inside code that might have its
own local `const window` a few lines later in the same block scope — it
silently shadows and throws on every call, which can itself look
exactly like "the feature is completely broken" and burn significant time
chasing a phantom.

**Second correction, same day**: the `materializeVersion` fix above was
*also* incomplete — Maro came straight back with a screenshot proving it:
select an element, don't deselect, scrub back before its activity starts —
still stuck fully visible. The distinguishing detail this time was
"still selected," not "already deselected" (every earlier verification
pass, mine included, had deselected before scrubbing back, which happened
to dodge the actual bug). Root cause, finally confirmed live: while
anything stays selected, `TimelinePlayback`'s own `onTick` fires every
single animation frame (`if (activeObjectId) onTick()`), which calls
`FourD.tsx`'s `handleTransformChange` → `setTransformTick`, which gives
`ModelObjects` a fresh `objects` array reference on every frame too. That
makes its `heavyChanged` check true every frame, so its "full pass" — which
unconditionally writes `child.visible = baseVisible` (a schedule-blind
showFaces/isolate/hidden computation) — reruns every frame as well,
racing against `TimelinePlayback`'s own correct per-frame write
(`mesh.visible = baseVisible && opacity > epsilon`) a few hundred lines
below. Whichever one commits last before the browser paints wins, and in
practice `ModelObjects`' write consistently won for as long as the element
stayed selected — not a flicker, a persistently wrong static frame, which
is exactly what both screenshots showed.

This was the exact "competing writer" theory floated *very* early in this
whole investigation (before the dev-server detour, before the diagnostic-
`window`-shadowing detour, before the `materializeVersion` fix) and never
actually acted on — worth remembering next time a strong lead gets
shelved mid-session for a more immediately reproducible symptom: it can
still be the real answer once the decoy is cleared away.

**The fix**: `ModelObjects` now only owns the direct `.visible` write for
a mesh nothing else controls. `TimelinePlayback` marks
`object.userData.timelineControlled = true` on every mesh it wires into a
`ResolvedTimelineTarget` with a real Mode A link — both in `resolve()`'s
own per-link loop and in the click-triggered migration effect — and
`ModelObjects`' per-mesh pass now does
`if (!child.userData.timelineControlled) child.visible = baseVisible`
instead of writing it unconditionally. `child.userData.baseVisible` is
still written every time regardless (that's the exact signal
`TimelinePlayback` already reads and combines with the animation state),
so Isolate/Hide/showFaces still correctly affect a schedule-linked element
— just via the one writer that's supposed to own `.visible` for it, not a
second one racing it every frame. Verified live on the real Hospital
project against the *exact* repro from the screenshots: select a footing,
leave it selected, scrub back before its 28 Jul 2026 start — now correctly
disappears while still selected, and scrubbing forward again correctly
brings it back, still selected throughout.

**Third correction, same day**: reported "still bugged" a third time —
Maro's own suspicion ("maybe it's because you're clicking from the
viewport, I'm clicking the IFC panel") was exactly right, and pointed at
a *second, independent* instance of the identical race, in code the
second-correction fix never touched. IfcDataPanel.tsx's own storey/type
selection (`handleSelectExpressIds`, the plural bulk sibling of
`handleSelectExpressId`) never materializes anything — by design, per its
own header — so it never reaches the individual-mesh path the previous fix
covers. It hits `ModelObjects`' *batch* heavy-pass instead, which had the
exact same unconditional-write bug: `batch.mesh.setVisibleAt(instanceId,
visible)` (schedule-blind, same `showFaces && !isolatedOut && !isChildHidden`
shape as the individual-mesh `baseVisible`), reran every frame for the same
onTick/transformTick reason, and won the same race against
`TimelinePlayback`'s own batch fast path — which a comment already sitting
in that exact code block had *predicted was impossible* ("TimelinePlayback's
runs unconditionally every single animation frame... always wins moments
later"), the same wrong assumption that made the individual-mesh version
of this bug ship in the first place. Fixed the same way:
`getBatchedInstanceInfo`'s own instances get marked into a
`timelineControlledInstanceIds` Set on the shared BatchedMesh's userData
when Mode A resolves a link for them, and `ModelObjects`' batch pass skips
the direct `setVisibleAt` for any instance in that set (still updates
`batchBaseVisibleByInstanceId`, the composable signal
`TimelinePlayback`'s own batch loop already reads). Verified live via all
three known selection entry points on the real Hospital project — direct
viewport click, spatial-tree "Select All on This Storey", and Class > Type
> Occurrence row — scrubbing back to day one while still selected now
correctly hides everything through every one of them, not just the one
that happened to get tested first.

**The lesson, a third time**: when a user says "you're not seeing what
I'm seeing," take the specific mechanism they propose seriously and test
*that exact path*, not just "the bug" in the abstract — two fixes in a row
looked complete because verification kept reusing the same one entry
point (a direct viewport click) instead of covering every UI surface that
can trigger the same underlying state change. A race condition between two
unconditional writers doesn't necessarily live in one place — if the
pattern exists once from a design assumption ("the other write always
happens after mine"), grep for the same assumption elsewhere before
declaring the bug class closed.

**Fourth correction, same day — the real one**: Maro pushed back hard on
the third fix's own explanation ("then why is it still unfixed") with a
fresh screenshot of the *exact same* metal-deck slab still showing at day
one, still selected. This one didn't fit either of the first two race
theories — the element had been genuinely clicked (not panel-selected),
and deselecting was never the difference (confirmed: the "stays selected"
race was already fixed). Live instrumentation (`useFrame`'s own `state`
param exposed to `globalThis` for one-off scene inspection, since nothing
else in this codebase already exposes the live THREE.js scene to the
console) proved, conclusively, that both the schedule math *and* every
writer fixed so far were correct: the one individually-materialized mesh
for this element read `visible: false` the whole time, and the shared
batch had zero remaining instances for its expressID at all. The
checkered pattern on screen was neither of those — it was one *orphaned*
batch instance, still holding the geometry, that nothing was tracking
anymore by name but that a monkey-patched `BatchedMesh.prototype.setVisibleAt`
(logging every call plus a stack trace) caught red-handed: `false` from
`ensureMaterialized` (elementBatching.ts) at click time, immediately
followed by `true` from this file's own per-frame batch loop — still
running, on the *very next* `requestAnimationFrame` tick, because the
`useEffect` that removes a migrated element's `bvTarget` from
`batchVisibilityTargetsRef` hadn't committed yet. `ensureMaterialized`'s
own hide is synchronous, inside the click handler; React's effect that's
supposed to stop the batch loop from re-touching that instance is not —
it can lag by one or more animation frames, and R3F's own frame loop does
not wait for it. In that gap, the batch loop still finds the *old*
`bvTarget`, computes visibility off whatever date the click happened on
(here, a date the element was legitimately built by), and writes it
straight over `ensureMaterialized`'s already-correct hide. Because nothing
ever revisits an orphaned instance once resolve() and the migration effect
have both stopped tracking it, that one wrong write stuck forever, on a
schedule-correct, fully-fixed-per-every-earlier-theory element.

**The actual fix**: `ResolvedBatchVisibilityTarget` now carries a direct
reference to the batch's own `expressIdByInstanceId` reverse map —
`elementBatching.ts`'s `ensureMaterialized` already deletes an instance
from that map synchronously, in the exact same tick as the correct
`setVisibleAt(id, false)` call, with no async gap of its own. The batch
loop now checks `bv.expressIdByInstanceId.has(instanceId)` before writing
anything — an instance missing from that map has already been claimed by
an individual mesh, no matter how many stale frames this bvTarget survives
before the migration effect gets around to removing it. This closes the
race at its true source rather than patching around one more symptom of
it, and — unlike the `materializeVersion`/`timelineControlled` marker
fixes earlier the same day — needs no per-call-site cooperation: it
protects every current and future path that calls `ensureMaterialized`/
`materializeAll`, not just the ones already known about. Verified live,
repeatedly, on the real Hospital project against the *exact* screenshot
that broke the third fix: click the metal-deck slab, scrub back to before
its 24 Feb 2028 start while it stays selected — correctly disappears every
time now, and scrubbing forward correctly rebuilds it.

**The lesson, a fourth time**: "the math is right and I fixed the known
writer" is not the same as "I found the bug" — when a fix's own live
instrumentation proves the *application* state was correct the whole time
(opacity 0, `.visible = false`, on the one mesh being tracked) yet the
screen still disagrees, stop trusting reasoning about the code and go
straight to the actual render target: monkey-patch the suspect API,
capture a stack trace on the wrong call, and read who actually made it.
Three plausible-sounding theories, independently confirmed by clean
targeted tests, still weren't the real bug — a raw call-site trace found
it in one shot where source-reading had failed three times in a row.

## 2026-07-22 — Animation profiles move up to the Activity level, and a second bug hiding behind the first

Maro's ask: assign an Animation Profile to an *Activity*, not just to
individual model-element links, so setting one profile bulk-drives every
3D element linked to that activity — plus a "3D Profile" column in
Scheduling.tsx showing "Default" until it's overridden. The data model
side was mechanical (new nullable `animation_profile_id` FK on
`activities`, mirrored schema fields, a validation helper, a migration)
and the cascade was a one-line change in three places that already read a
link's own profile: `link.animation_profile_id ?? activity.animation_profile_id`,
falling through to the global default only if neither is set.

**Bug one, in the new dropdown itself**: the "3D Profile" cell's
`<select>` followed the same `onChange`-sets-state / `onBlur`-commits
pattern every other editable cell in that grid already used. For a native
`<select>`, picking an option can fire `change` then `blur` back-to-back
in the same event pass — and `onBlur`'s `commitEdit()` was closing over
the *previous* render's `editingValue` (still `''`), so it PATCHed a
null-reverting no-op that landed after the correct save. Confirmed with
`read_network_requests` (two PATCH 200s per click, final DB state always
null) and reproduced identically by dispatching `change`+`focusout` via
raw DOM events through `javascript_tool`, ruling out an automation
artifact. Fixed by committing straight from the change event's own
`e.target.value` and dropping the onBlur commit for this one field —
`onChange` is already the complete "user is done" signal for a dropdown.

**Bug two, invisible behind bug one**: after that fix, the save *still*
didn't stick on the very next live re-test. Instrumenting `fetch`/XHR
directly (see [[feedback_stale_dev_server]]) showed the PATCH request
body was correct and got a real `200`, but the JSON response body's key
list — 53 keys, `calendar_id` present, `animation_profile_id` absent —
proved the *backend* didn't know the field existed, despite the model,
schema, and migration all being right there on disk and a fresh
`python -c "from app.schemas.activity import ActivityResponse; ..."` in
the same venv confirming the field was in `model_fields`. The running
`uvicorn`/`run.py` process was a genuine Windows zombie: `netstat`/
`Get-NetTCPConnection` showed *two* processes both `LISTEN`ing on 8000,
and the stale one's PID was unkillable by `Stop-Process -Force` or
`taskkill /F` ("not found") and unqueryable by `Get-Process`/CIM, yet it
kept answering real HTTP requests with the old schema. Found by
enumerating processes by *command line* (`Get-CimInstance Win32_Process |
Where CommandLine -match 'run.py'`) instead of trusting a remembered PID,
which turned up the true duplicate; killing every match and re-verifying
`Get-NetTCPConnection -LocalPort 8000` was empty before the next restart
finally fixed it. Full data path re-verified after that: PATCH persists
→ survives a fresh reload → the 4D module's own `/activities` fetch for
that activity carries the right `animation_profile_id` — confirmed via
the same fetch/XHR instrumentation trick, not just eyeballing the grid.

**The lesson**: a "confirmed bug, confirmed fix, still doesn't work on
re-test" loop is a signal to stop re-reading the frontend diff and check
whether the *server* actually restarted — a fresh restart log message is
not proof; `curl .../openapi.json` and grep for the new field name is.
And when a process refuses to die via the normal tools, that's not a
reason to keep retrying the same kill — it's a sign there are two of them
and you're only killing one.

## 2026-07-22 (later same day) — "Pivot Rotation," and a save that only ever completes once you look away

Maro's ask, in his own words: "i want to be able to change pivot
rotation, right now although the car and road are adjacent, if i move
the car it will move at an angle" — turned out to mean the plain Move
gizmo, not a Follow Path binding (confirmed by asking first rather than
guessing, given path_follower.py's `orient_to_path` was an equally
plausible reading). The existing "Set Pivot" feature (elementPivot.ts,
2026-07-12) already redefines an object's rotation/scale *origin*
without moving its visible geometry — Pivot Rotation is the same idea
for *orientation*: redefine what an object's own local axes point in,
without visibly rotating it, so switching the Move gizmo to Local space
(a three.js capability that already existed but had never been wired
into this app's own UI) drags along that custom frame instead of either
raw world axes or the object's true visible rotation.

**The math**: geometry (or, for a Group, every child's position *and*
own quaternion) gets pre-rotated by the *inverse* of the pivot rotation
offset, while the object's own quaternion gains the offset on top —
`object.quaternion = Q0 * R`, geometry pre-rotated by `R⁻¹`, so the two
cancel out visually. Order matters: the existing position-pivot
compensation (`object.translateX/Y/Z`, which moves along whatever the
object's *current* local axes are) has to run *before* `R` gets folded
into the quaternion, or it would translate along the new, rotated axes
instead of the ones the geometry was actually recentered in — a subtle
one-line reordering bug that's easy to get backwards and only shows up
the moment someone sets both a pivot point *and* a pivot rotation on the
same object. Verified by algebra first, then live: setting a 90° pivot
rotation left two screenshots pixel-identical, while the Local-mode
gizmo's own arrows visibly swung round to the new frame — a good general
pattern for confirming a "should look unchanged" compensation actually
is, rather than trusting the derivation alone.

**Bug found along the way, #1**: testing this against the sample "Snowdon
Towers Sample Site.ifc" file, *no* transform edit ever produced a single
network request — not the new Pivot Rotation fields, not even the
plain, years-old Rotation field. Root cause: `FourD.tsx`'s
`persistActiveTransform` bailed out entirely (`if (!activeTransformObject
|| !activeSceneObject?.fileId) return`) whenever `fileId` was still null,
*before* ever reaching the self-heal logic a few lines further down that
was specifically written to recover exactly that case (its own comment
even says so). Fixed by only gating on the object/scene-object existing,
letting the self-heal (or its own proper user-facing error) actually run.

**Bug found along the way, #2, hiding behind #1**: fixing that still
produced zero network activity. A one-line `console.log` inside
`persistActiveTransform` showed it firing *dozens of times a second* —
`TimelinePlayback`'s own per-frame `onTick` (`Viewport3D.tsx`: `if
(activeObjectId) onTick()`) is wired to the exact same callback
(`onTransformChange`) a real gizmo edit uses, completely unconditionally,
for as long as *any* object is selected. Since `persistActiveTransform`
clears and reschedules its own 700ms debounce on every call, a
continuously-refiring `onTick` means the debounce can never survive long
enough to fire while the object stays selected — the save only actually
lands the moment you deselect (or switch to a different object), letting
the last-scheduled timer finally run undisturbed. Confirmed directly:
deselecting produced the exact POST that had been silently queued the
whole time.

Flagged to Maro rather than silently fixed alongside bug #1 — he asked
for it fixed in the same pass. The real fix: give `onTick` its own
callback (`Viewport3D`'s new `onTimelineTick` prop → `FourD.tsx`'s new
`handleTransformTick`, which only does `setTransformTick(t => t + 1)`)
instead of sharing `onTransformChange` with a real gizmo edit
(`handleTransformChange`, which still also calls
`persistActiveTransform`). Re-verified live afterward, deliberately
*without* deselecting this time (the whole point) — the save now landed
on its own, correct pivot rotation value included, while the object
stayed selected throughout.

**The lesson**: "zero network requests, zero errors" doesn't mean "the
guard is wrong" — it can just as easily mean "the thing scheduling the
request is being cancelled before it ever gets a chance to run." A
single `console.log` at the top of the suspect function, read for
*frequency* rather than presence/absence, found in one shot what several
rounds of XHR-log-diffing across page reloads had missed. And a save
mechanism that "eventually" works once you stop touching the thing you
just edited is not obviously broken in normal use — it took deliberately
keeping an object selected while checking the network tab, which is
precisely what testing (and not `console.log`-first debugging) does
differently from a user's own workflow.

## 2026-07-23 — "Snap to Surface," and a raycast that quietly can't see schedule-linked IFC elements

Maro's ask: drag an element (a car) and have it rest on whatever other
geometry (a road) is directly underneath it, so only the horizontal drag
needs doing by hand. Built as a small, self-contained addition: a ray cast
straight down from the dragged object's current position, first hit (other
than the object's own subtree) wins, only the vertical position component
gets overwritten — deliberately *not* persisted anywhere (unlike Pivot
Rotation), since it describes how dragging behaves right now, not a fact
about the object. A Global/Local-style toggle, translate-mode only.

**Verification took a very different shape than usual** — no visual "did it
move correctly" screenshot comparison this time, because getting two real
objects into the same neighborhood in world space (a plain mesh import
centered near its own local origin; this project's sample IFC file, whose
geometry carries real large-scale site-survey coordinates) turned out to be
its own small ordeal, on top of an unrelated WebGL-context exhaustion
symptom (the viewport rendering nothing but the gizmo after a long run of
same-tab reloads — fixed by opening a *fresh* tab, not by anything in the
app). Ended up temporarily exposing the raycast helper and a couple of
scene references on `window` to test it directly from the console with
real objects rather than fighting camera framing — same one-off-debug-hook
pattern this project's memory already has on file for scene inspection,
removed again before commit.

**What that testing actually found**: `THREE.Raycaster.intersectObjects`
against a plain mesh (`car.fbx`) works exactly as expected — a raycast
straight through its own known world-space bounding box hit it immediately.
The *same* raycast against the sample IFC building's batched geometry
returned zero hits, every time, from dozens of different positions
including dead center of its own bounding box. Traced to
`THREE.BatchedMesh.getVisibleAt()` — sampled 126 instances spread evenly
across all 17,254 in the batch, every single one `false`, despite the
building rendering completely normally on screen. Confirmed this batch's
elements are genuinely linked to real schedule activities (Isolate's own
"Linked Activities (40)" popup listed real T-00xx codes) — meaning their
visibility is governed by this app's own timeline/schedule-driven pass
(Viewport3D.tsx's own `timelineControlledInstanceIds` carve-out, which
deliberately skips the plain settings-driven base-visibility pass for
exactly these elements), not the simpler always-on default every other
instance gets. In a session where the Animation Timeline was never opened
— true of a plain fresh page load — nothing ever resolves a "current date"
to drive that schedule-visibility pass, and the instances stay at whatever
`visible` state that leaves them in for raycast purposes, even though
*rendering* clearly isn't gated the same way (the building draws fine
regardless).

**First reported "still not working," and a genuinely wrong assumption**:
initially flagged this to Maro as a maybe-working-as-designed timeline
dependency rather than fixed outright. He pushed back with a directly
relevant counter-example: the Measure tool's own Area (face) mode *can*
detect and measure a selected IFC element's surface. That was the right
challenge — Measure's own `MeasurementCatcher` raycasts the exact same way
(`raycaster.intersectObjects(scene.children, true)`), so if it "just
works," the BatchedMesh-visibility theory needed to explain that too, not
wave it away. Re-reading `MeasurementGizmo.tsx` closely enough answered it
without more guessing: it only *resolves a face* against an already-
`ensureMaterialized`'d element — real per-element meshes, not the raw
batch — and *every* UI path that selects an element (viewport click, IFC
Data tree) already calls `ensureMaterialized` on it first. Measure "working
on a selected element" and "BatchedMesh.raycast returning zero hits" were
never in conflict; Measure was just never actually raycasting the still-
batched geometry to begin with.

**The real fix, once that was untangled**: `THREE.BatchedMesh.raycast`
(`node_modules/three/src/objects/BatchedMesh.js:926`) skips any instance
whose own `drawInfo[i].visible` is `false` — confirmed by reading the
library source directly, not inferred. Rather than touching this app's own
timeline-visibility machinery (out of scope, and a much larger blast
radius), `snapObjectToSurface` now temporarily forces every instance's
flag `true` — via the exact instance ids `BatchState.expressIdByInstanceId`
already tracks, no guessing at a valid index range — runs the raycast, then
restores every flag synchronously before returning, so nothing else in the
app (an isolated view, a live timeline) ever observes the change. Verified
live: `allHitsCount` went from `0` to `8` the moment the object's own
horizontal drag position passed over real roof geometry.

**A second, independent bug turned up right behind the first one**: fixing
the raycast, the car still didn't visibly move — `hit` was real, but
`object.position.z` (matching `upAxis`'s own 'z' convention) silently
assumed the object's own local Z axis IS world-vertical. True only for an
object with no axis-correction wrapper of its own; `car.fbx` here is Y-up
under this Z-up scene, sitting inside a 90°-about-X correction `<group>`
(see `toLocalPoint`'s own header, same file) under which local *Y*, not Z,
is the one that's actually world-vertical. The raycast had been finding
real hits the whole time in some earlier attempts too — the fix just kept
writing to the wrong field. Corrected by working entirely in *world* space:
take the object's current world position, replace only its world-vertical
component with the hit's, convert the whole point back to local via
`worldToLocal` in one shot, and `.copy()` it onto `object.position` wholly
— sidesteps ever needing to know which local axis is "up" for any
particular object's own wrapper, since `worldToLocal` already accounts for
it correctly. Verified live, repeatedly: Z dropped from a deliberately-set
50 down to 8.126 (the real roof height) the instant the fix landed, and
kept tracking correctly (6.614 at a different horizontal position) across
further drags.

**The lesson**: a first hypothesis that fits the evidence isn't the same as
a *ruled-out* one — Maro's counter-example (Measure "just works") was the
signal that the timeline-visibility theory, while plausible, hadn't
actually been checked against the one piece of contrary evidence sitting
in the same codebase. And a fixed root cause doesn't guarantee a fixed
symptom: the visibility gate and the wrong-axis-write were two fully
independent bugs stacked on the same feature, each capable of producing
the *identical* "nothing happens" symptom on its own — fixing the first
one and re-testing was what surfaced the second, not further reasoning
about the first.

## 2026-07-23 (later same day) — "Pivot to Center"/"Pivot to Base," and a
stale transform hiding behind a working feature

**What Maro actually hit**: Snap to Surface (just built, above) rests an
object's *pivot* on whatever's underneath it, not its visible geometry.
For most imports the pivot starts at the object's own geometric middle, so
snapping the car onto the road buried it up to the waist instead of
resting its wheels down — technically working exactly as built, but not
useful the way Maro needed it. His own diagnosis was exactly right: "snap
to surface wont work if the pivot is the middle of the car."

**The fix**: two new one-click presets next to the existing "Pick in
Viewport"/"Reset" pivot controls — "Center" sets the pivot to the object's
own bounding-box center, "Base" does the same but pulls the vertical
component down to the box's own bottom. Both computed the same way Snap to
Surface itself was fixed to work (its own header, above): entirely in
*world* space via `Box3().setFromObject` and `worldToLocal`, never
guessing which of the object's own local axes is "up" — `car.fbx`'s own
axis-correction wrapper is exactly the case that makes guessing wrong.

**A second bug, and it only showed up on the second click**: "Center"
alone worked fine. Clicking "Center" then "Base" right after did not —
"Base" landed nowhere near the car. Root cause: `setPivot()` (existing
code, from the earlier Pivot Rotation work) doesn't just record a pivot
point, it shifts the object's own `position` to keep the mesh looking
visually unchanged. `Box3().setFromObject` and `worldToLocal` both read
the object's *current* `matrixWorld` — after "Center" had already run
once, that matrix reflected the pivot-compensated position, not the
object's true original one, so the "Base" calculation was silently built
on top of an already-shifted frame of reference. Confirmed by logging both
calls' intermediate values: the world-space center points differed only in
the expected way (same X/Y, different Z), but the local points fed into
`setPivot` were wildly different — proof the `worldToLocal` conversion
itself, not the box math, was the thing being corrupted.

**Fix**: call `setPivot(object, null)` — the same reset `setPivot` already
does for its own "Reset" button, restoring the object's true pre-pivot
position and geometry from its lazily-captured snapshot — as the first
step inside the preset handler, before computing anything. Same effect as
Maro clicking "Reset" first, just automatic and synchronous so there's no
visible flash before the real target pivot lands.

**Verified end-to-end, not just in isolation**: clicking "Center" then
"Base" back to back now lands correctly (X/Y unchanged, only the vertical
component moves, matching the geometric relationship they should have).
Then, combined with Snap to Surface in the actual "Site and car" test
project: with "Base" active, dragging the car from a deliberately-high
test position (world Z = 150, well above the road) down through the
gizmo's vertical axis landed it at world Z = -1.83 — a real point on the
road surface, not a fallback or leftover value — with the wheels, not the
car's body-center, visibly resting on the surface.

**The lesson**: the same "read the object's current transform" trap that
broke Snap to Surface's axis handling showed up again one layer up, in
code that was itself built to fix that first bug — computing correctly in
world space doesn't help if the world-space matrix being read is already
stale from an earlier mutation on the same object. Any code that reads
`matrixWorld`/`worldToLocal` after a prior transform-mutating call on the
same object needs to ask whether that prior call left the object in a
"visually unchanged but numerically offset" state, the way `setPivot` does
by design.

## 2026-07-23 (later still) — Importing a mesh's own baked-in animation,
optionally — and a first design that didn't match what Maro actually meant

**What Maro asked for**: he'd exported `car2.fbx` from Blender with "a
simple animation" baked into it, and wanted to be able to bring that
animation in with the mesh, optionally — not every import should have to
carry its own animation along.

**First cut, built and shipped, then wrong**: asked up front whether the
mesh's own animation should tie to the 4D schedule timeline or play
independently — Maro chose independent — and built exactly that: a
`THREE.AnimationMixer` per object, created the first time an imported
object showed up with a non-empty `.animations` array, every clip started
looping immediately via `AnimationAction`'s own default `LoopRepeat`, with
a Play/Pause toggle in a new "Embedded Animation" section of the Properties
panel. Verified working end-to-end (a hand-authored test file, since
`car2.fbx` itself turned out to have no animation `FBXLoader` could
extract at all — see the next entry down for that whole detour). Maro's
actual reaction once he saw it running: "the animation plays but i dont
see its keyframes in the animation panel" — meaning the Animation Timeline
window, this app's own scrubbable per-date keyframe track. His follow-up
made the real ask explicit: "we discussed normal 3d animation before,
being able to animate the keyframes independent of schedule activities.
the same thing" — a reference to `elementKeyframes.ts`'s own Mode B system
(2026-07-08, see that file's header), which already exists precisely so a
freshly-added object can be keyframed without needing a linked Activity at
all. An always-looping preview mixer that never touches that system was
never going to satisfy "the same thing," no matter how well it worked on
its own terms — it was solving "can I see this file's animation play" when
the actual ask was "can I get this file's animation onto my normal
keyframe timeline, editable exactly like everything else there."

**Scrapped, not patched** — the whole `AnimationMixer`/Play-Pause-toggle
subsystem (`Viewport3D.tsx`'s `ModelObjects`, `PropertiesPanel.tsx`'s
`EmbeddedAnimationSupport`) came back out cleanly to a net-zero diff
against those two files, replaced by a new `embeddedAnimationBake.ts`:
converts the clip into real `ElementKeyframe` rows (same
`elementKeyframes.upsert()` a manual Location-field keyframe click already
calls) at import time, one calendar day per clip-second starting at local
midnight "today" (Maro's own confirmed choice over a start-date/duration
dialog), then clears `object.animations` so nothing plays outside those
real keyframes afterward. This is what actually satisfies "the same
thing" — the imported motion now shows up as ordinary orange diamond
markers on the Animation Timeline, drags/deletes like any other keyframe,
and needs zero playback code of its own since `Viewport3D.tsx`'s existing
`applyKeyframedTransform` already drives every Mode B object exactly this
way.

**The one real piece of new math**: `AnimationClip` tracks target a node
*by name* within the imported hierarchy (`THREE.PropertyBinding.
parseTrackName`/`findNode`), and both `FBXLoader` and `GLTFLoader` always
wrap even a single animated object in an extra root Group — so the
animated node is almost never the same object `ElementKeyframe`'s
pos_x/rot_x/scale_x fields actually drive (the import's own root,
`SceneObject.object`). Baking the node's *raw* local values onto the root
would be wrong whenever that node sits at any static offset within the
root; instead `embeddedAnimationBake.ts` samples the node's value at each
of the clip's own keyframe times (unioned across its position/quaternion/
scale tracks), takes the **delta** from that node's own value at the
first sample, and composes that delta onto the *root's* own base pose
(vector addition for position, proper quaternion composition — not naive
per-axis Euler subtraction — for rotation, decomposed back to Euler once
at the end since that's how this app stores rotation everywhere else).
Sampling itself goes through a real, throwaway `AnimationMixer.setTime()`
(an absolute seek) rather than hand-rolling per-track interpolant math —
`KeyframeTrack.createInterpolant` is a genuine runtime method but isn't
part of three.js's published TS surface, so calling it directly doesn't
typecheck against this project's own `three` version. Scoped deliberately
to the single-rigid-object case only (every track must target the exact
same node) — a real multi-bone skeletal rig has no way to express "a
different value per bone" in `ElementKeyframe`'s schema (one position/
rotation/scale per *element*, not per node within it, same "mesh-kind, no
stable per-sub-element identity yet" scope every other Mode B feature in
this codebase already draws — Path Progress's own header,
`timelinePlayback.ts`); that case returns `null` and surfaces as a real,
visible import error instead of silently producing nothing.

**Verified live** in the "Site and car" project with a hand-authored
3-keyframe test file (same one built to verify the first, scrapped
design — see the entry below): after import, the Animation Timeline
window went from "No dated activities yet" straight to a real
23–25 Jul 2026 range with three orange diamonds on the object's own
Location row, and scrubbing the middle date read back a correctly
*interpolated* Location X (2.7 at a scrub position a little before the
exact keyframe timestamp, converging to 3 exactly on it) — real linear
interpolation between real dated keyframes, not a canned value. Cleaned up
afterward through the app's own existing "Unload & Delete Links" flow,
which already knew about and offered to delete the 9 keyframes this bake
had just created (3 dates × pos_x/pos_y/pos_z as one group, since position
bakes all three axes together once *any* of them varies — matching
Blender's own default "keyframe the whole vector, not just the one
component that moved" behaviour) — no bespoke cleanup code needed, this
app already had the right tool for it.

**The lesson**: a feature can be fully correct in isolation and still be
the wrong feature — Maro's own two-sentence correction only made sense
because he named the *specific existing system* ("normal 3d animation...
independent of schedule activities") the new one should have plugged into
from the start, rather than living beside it as a disconnected preview.
Worth listening for "the same thing as X" as a literal integration
requirement, not just a vibe check on the general idea.

## 2026-07-23 (later still) — ...and the two real bugs of my own found
verifying it, neither in the shipped code

**First**: `car2.fbx` itself — parsing it directly through the exact same
`FBXLoader` code this app uses (a plain Node script, stubbing just enough
of `window`/`document` to get FBXLoader's embedded-texture-loading code to
stop throwing) came back with `animations.length === 0`. Not a bug in this
feature — the file genuinely has no AnimStack/clip `FBXLoader` can
extract, most likely because Blender's own FBX export didn't have "Bake
Animation" (or "Export Animation") turned on. Verifying the *feature
itself* worked needed a second file, so a tiny single-triangle `.gltf`
with one animated `translation` channel got hand-authored directly as
JSON (self-contained, base64-embedded buffer, no external `.bin` — small
enough to actually upload through this session's own browser-automation
tooling, unlike the 12MB real file).

**Second, mine again**: with the first (scrapped) always-looping design,
after importing the test file and hitting Play, `object.position.x` read
`0` the whole time through a debug console check — looked like the mixer
wasn't running at all. It was running fine; GLTFLoader wraps a single-node
scene in a wrapper `Group` (`gltf.scene`) with the actual named node as a
*child* — the animation channel targets that child ("TestBox") by name,
not the wrapper root I'd been reading `.position` off of. Checking the
child's position instead showed it correctly partway through the 0→3
slide. (This exact same node-vs-wrapper structure is *why* the final,
correct design needed the delta-from-node/compose-onto-root math above —
the debugging mistake and the real design requirement turned out to be the
same underlying fact about how these loaders build their scene graphs.)

**The lesson**: "the file the user described should have an animation" and
"the file on disk actually parses to one, through this exact code" are two
different claims, and only the second one is checkable without guessing —
worth confirming directly (a throwaway Node script reusing the real
loader) before assuming a "nothing happened" report is this feature's own
bug rather than the input file's. And once again here, a fresh custom test
file's own object hierarchy (single node wrapped in a scene Group) came
with its own trap for reading state back out via script — the same class
of "know exactly which object in the hierarchy you're actually reading"
mistake as the wrong-axis and stale-transform bugs earlier this same day,
just one level further down the tree this time.

## 2026-07-23 (later still) — Box-select, Copy/Paste, and Reverse for the
Animation Timeline's keyframes

**What Maro asked for**: "allow me to drag and select all keyframe and
delete or copy and paste" — then, right after, "reverse too." Up to this
point every keyframe marker on the Animation Timeline (`AnimationActorsList
.tsx`) could only be dragged (move) or right-clicked (delete) *one day-
group at a time* — no way to grab several at once.

**Two scoping questions asked and answered up front**: (1) does a drag-
select on one sub-track (say, Location) grab just that row, or every row
for the object at once (Location + Rotation + Scale + 3D Path together) —
Maro chose "every row together," matching Blender's own Dope Sheet box-
select; (2) where does a paste land — Maro chose "at the current playhead
date," with every pasted keyframe keeping its own original offset from the
earliest one in the copied set (so pasting a 3-keyframe clip re-creates
the same shape starting wherever the scrubber currently is).

**How it's built**: selection is deliberately scoped to *one actor at a
time* (`selectedActorKey` + `selectedIds`, lifted into
`AnimationActorsList` itself, above `ActorRow`) — box-selecting a new
actor's row clears whatever was selected in a different one, rather than
building a cross-object selection set nothing else in this UI supports
editing together anyway. The drag itself (`useBoxSelect`, inside
`ActorRow`) is horizontal-only: the highlight rectangle always spans the
full height of that actor's stacked sub-tracks regardless of the drag's
own Y, since "which time range" is the only thing distinguishing one
keyframe from another here — there's no vertical channel-picking concept
to build. Reads the actor's own flat, ungrouped `keyframes` array directly
(every field, every sub-track) rather than re-deriving from the day-
grouped sub-track rows, so a horizontal date-range filter over that same
list is exactly the set a human dragging across those diamonds would
expect to grab. Required splitting `ActorRow`'s previous single "label +
content, one flex row per sub-track" layout into two separate stacked
columns (a label column, a content column) so the box-select container's
own bounding rect lines up exactly with what each `KeyframeTrack` row's
own clientX-to-date math already uses — attaching the drag listener to a
wrapper that also included the label column would have offset every
computed date by the label's own width.

**Copy/Paste/Reverse, and why they needed almost no new backend
plumbing**: `elementKeyframes.upsert()` (insert-or-overwrite at an exact
date) already existed and already does everything Paste needs — it just
needed a new `handleCreateKeyframes` wrapper in FourD.tsx to loop it over
a list of rows instead of one at a time (same "the list component computes
*what*, FourD.tsx does the actual API call" split `handleMoveKeyframes`/
`handleDeleteKeyframes` already use). Bulk Delete needed *no* new handler
at all — `handleDeleteKeyframes` already just loops `elementKeyframes.
remove()` over whatever list it's given, so a multi-select Delete reuses
it verbatim, unchanged. Reverse is the one genuinely new operation:
groups the given keyframes by (element, field) track, sorts each by date,
then swaps every keyframe's own value for the one at its mirrored
position (first ↔ last, second ↔ second-to-last, ...) — dates never move,
only which value sits on which date, via the same upsert-at-an-existing-
date call every other bulk op already relies on.

**A real bug found cleaning up the test data afterward, not during the
feature itself**: the selection toolbar's own "N keyframes selected" count
read `selectedIds.size` — after unloading the test object (which deletes
its keyframes server-side), that count stayed frozen at its last value
forever, showing a toolbar whose Copy/Reverse/Delete buttons would all
silently no-op against `selectedKeyframes`, which — correctly — had
already gone empty. Fixed by deriving both the visibility check and the
displayed count from `selectedKeyframes.length` instead of
`selectedIds.size`, so the bar honestly reflects what those buttons would
actually act on and disappears on its own the moment that's empty — no
separate cleanup effect needed to keep the two in sync.

**A verification wrinkle worth remembering, not a shipped bug**: testing
this via repeated automated `left_click_drag` calls in quick succession
occasionally left a box-select's drag state stuck (a frozen selection
rectangle, no completed selection) — traced to the drag's `pointerup`
apparently not always reaching this component's own `window`-level
listener when a new automated drag fired before the previous one's cycle
had fully resolved. A plain page reload between attempts always produced
a clean, correctly-completed selection afterward, and this exact
"register pointermove/pointerup on `window` inside the pointerdown
handler" pattern already exists twice elsewhere in this same file
(`KeyframeTrack`'s own single-marker drag, `TimelineWindow.tsx`'s own
scrubber-marker drag) with no reported issue from real use — treated as
an artifact of rapid-fire scripted drags rather than evidence of a real
bug, since a real user drags once, deliberately, and lets go.

**Verified live**: box-selecting three keyframes on a test object's
Location row showed "9 keyframes selected" (3 dates × pos_x/y/z) with the
diamonds turning sky-blue; Copy showed "9 keyframes copied"; scrubbing the
playhead elsewhere and clicking "Paste at playhead" created a new cluster
of diamonds at the expected offset dates (confirmed by the schedule's own
date range visibly extending to cover them); Delete removed exactly the
selected diamonds and cleared the selection; Reverse ran without error
against a fresh box-selection. Test object and its keyframes fully
removed afterward via the app's own existing "Unload & Delete Links" flow.

**The lesson**: reusing an existing insert-or-overwrite primitive
(`upsert`) turned three of four requested operations (Delete, Copy, Paste)
into thin wrappers around code that already existed and was already
trusted — only Reverse needed genuinely new logic. Worth checking what a
new bulk operation can actually reduce to before assuming it needs its own
bespoke backend path.

## 2026-07-23 (later still) — A manual upper limit for the Animation
Timeline, and a drag gizmo for editing the pivot itself

**Upper limit**: Maro couldn't extend the timeline past its last dated
activity/keyframe — `scheduleEnd` (`timelinePlayback.ts`) was always
*computed* (latest activity finish / keyframe date), with no manual
override anywhere, so typing a bigger Frame/Seconds number in
`TimelineWindow.tsx`'s own toolbar input just got silently clamped back
down. Added a separate "End" field next to the existing playhead input —
extends-only by design (Maro's explicit choice over a truncatable
Blender-style Start/End pair): typing a value past the real computed end
sets a local override, typing at-or-below it clears the override and falls
back automatically, so a later keyframe added past the old override just
keeps working without the user ever touching this field again.

**Edit Pivot gizmo**: Maro's next ask — "I want a gizmo for the pivot
manipulations not just for the mesh" — since Pivot Point/Pivot Rotation
(`elementPivot.ts`) were typed-fields-only (plus a one-shot viewport click
for the point, nothing at all for rotation). New toggle in
`TransformPanel.tsx`, next to Move/Rotate/Scale: with it on, the *same*
gizmo, still attached to the real object (no second gizmo, no proxy
object), is reinterpreted — since the pivot **is** the object's own local
origin, by definition, always, TransformControls has already moved
`object.position`/`quaternion` to exactly where the pivot should end up by
the time `onChange` fires each drag tick. `applyGizmoDragAsPivotEdit`
(`elementPivot.ts`) just solves `applyPivot`'s own position/quaternion
formula in reverse for the pivotPoint/pivotRotation override that
reproduces that same transform, then reapplies it through the existing
`setPivot`/`setPivotRotation` — which recenters the geometry so the
*visible* mesh stays exactly put, only the invisible origin (and the
gizmo riding on it) actually moves.

**A real regression of my own, caught by Maro from two screenshots**:
first version of "Apply Transform now also resets Pivot/Pivot Rotation"
(a genuine gap — the *stale* prePivot snapshot it left behind would
otherwise corrupt the next pivot edit) went one step too far and deleted
`pivotPoint`/`pivotRotation` outright. Since Location/Rotation always
mirror wherever the pivot currently sits, zeroing the pivot silently
snapped the object to a *different* world position/orientation than it
had a moment before — Maro's before/after screenshots showed Pivot
1.105/1.5/0.002 + 3.393°/-8.741°/23.947° collapsing to all zeros, car
included. The actual fix: Pivot Point/Pivot Rotation are a *sticky*
property of the object (Blender's own Object Origin never moves under
Ctrl+A either) — `resetPivotForBake` now only clears the genuinely-stale
prePivot snapshot and immediately recaptures + reapplies the *unchanged*
pivot on top of it, reproducing the exact same numbers and world position
the object had a moment before the bake, just backed by fresh bookkeeping
instead of a coincidence. Worth remembering for next time: "also reset
X" is not automatically correct just because X sits in the same panel as
things that genuinely do reset — check what X actually *represents*
before flattening it.

**FBX/OBJ textures rendering correct in Gouraud but dark/grey ("black") in
Flat/Rendered PBR**: traced to `FBXLoader`'s own material conversion,
confirmed directly against the actual binary file (`man.fbx`'s own
`ShadingModel: "Phong"` / `FbxSurfacePhong` strings — see this file's
companion `COMMANDS_GLOSSARY.md` entry for how), not assumed — it maps
straight to `THREE.MeshPhongMaterial`, never `MeshStandardMaterial`. This
app's whole render/lighting pipeline is PBR (the HDR environment,
metalness/roughness texture slots, every *other* material-creation call
site already using `MeshStandardMaterial`) — a classic Phong material
doesn't receive `scene.environment`'s image-based lighting at all (a real
three.js limitation, not a config toggle), so next to a PBR-lit scene it
renders visibly under-lit and dull. Gouraud Shaded looked fine purely
because `getGouraudVariant` builds its own separate `MeshLambertMaterial`
stand-in straight from map/color — it never touches the broken Phong
material's own lighting response at all, so it accidentally sidestepped
the whole bug. Fixed in `import3d.ts`: every FBX/OBJ mesh's material gets
converted to a real `MeshStandardMaterial` (reusing the same map/normalMap/
color/emissive textures, `metalness: 0`/`roughness: 0.8` as a safe non-
metal default) immediately after load, before anything else snapshots it
as "the original." GLTF/GLB untouched — glTF's material model is PBR
metallic-roughness by spec, so `GLTFLoader` already returns a real
`MeshStandardMaterial`/`MeshPhysicalMaterial`.

**Not yet verified live** (unlike everything else in this entry) — Maro
asked to commit before re-importing `man.fbx` to confirm the fix.

## 2026-07-31 — Picking up a large uncommitted Annotation/Zone/Grow-Z
rework, then building a new "Radial Progress Charts" feature end to end

**Where the previous session had stopped**: a substantial Annotation/Zone
rework was sitting fully built but uncommitted (9 chained Alembic
migrations) — the "footnote" annotation kind scrapped and folded into
"comment" (with a data migration for existing rows), the resolve/reopen
`status` field removed outright, and a full CAD-style bent leader-line
system added (offset_x/y/z, visible toggle, dot radius/color/rotation/
scale, box_shape, placemark scale/rotation, background_opacity, and an
animate/animation_loop reveal keyed as `ElementKeyframe` rows — same
`anim_start`/`anim_end` convention Path/Zone already established — so it
shows up in the Animation Timeline independent of any scheduled Activity).
Separately, four new Animation Profile presets ("Grow X/-X/Y/-Y") had
shipped the day before: a real materialise-across-footprint wipe via a
moving world-space clip plane (`growClipPlane` in `Viewport3D.tsx`), not
opacity fade or rigid translation. All of it verified (31/31 backend tests,
clean `tsc`) but never committed, and no Learning Log entry existed for it —
the session had ended mid-work rather than at a natural stopping point.
Backend tests were re-run to confirm the inherited state was actually sound
before building on top of it.

**Grow Z**, per Maro: "add a z axis grow profile for animations like
concrete column formations etc" — turned out to need zero new plumbing.
`growAxisWorldVector` (`Viewport3D.tsx`) already had a branch resolving the
semantic *vertical* axis correctly for either Y-up or Z-up projects; it
just had no preset exposing it. Added `Grow Z`/`Grow -Z` to
`animationProfiles.ts`'s `BUILTIN_PRESETS` — direction 1 (default) grows
bottom-to-top, matching a column casting upward out of its own base.

**Radial Progress Charts** — a new feature end to end, per Maro's own
Synchro-style reference screenshot (a black-labeled progress ring per
discipline, e.g. "CONCRETE STRUCTURE" filling orange as work progresses).
Planned with `EnterPlanMode` first since it touched a genuinely new overlay
category — not a 3D-world object like Zone/Annotation/Path, but a
screen-space HUD widget with a saved percentage position:

- **Backend**: a `RadialChart` resource mirroring Zone's file layout exactly
  (model/schema/service/api, one new Alembic migration) plus a PNG-icon
  upload/download pair reusing `model3d_storage.py`'s existing disk-storage
  helpers (same convention as Material Preset textures — opaque UUID
  filename on disk, never the user's own name).
- **Progress math**: `radialChartProgress.ts` is a direct TypeScript port of
  `scheduling_cpm.py`'s own `elapsed_duration_fraction` (same degenerate-
  window handling), aggregated duration-weighted across whichever
  Activities match a chart's own User Defined Field filter (e.g. "Sub
  Discipline" = "Concrete Works") — reusing the existing
  `POST /user-defined-fields/values/bulk-fetch` endpoint client-side rather
  than adding a new backend query.
- **Live HUD**: `RadialChartHud.tsx` renders as a plain absolutely-positioned
  `<div>` sibling to Viewport3D's `<Canvas>` (same convention its existing
  corner badges already use), runs its own `requestAnimationFrame` tick
  loop reading `timelineDateRef.current` directly (never a React prop —
  same "don't re-render the whole tree every scrub frame" reasoning that
  ref already documents), and is dragged via a `DockDivider.tsx`-style
  native mousemove/mouseup listener pair, converting pixel deltas into a
  percent-of-viewport position committed on release.
- **Export**: a new `includeRadialCharts` master toggle in
  `RenderCaptureSettings` (same "off by default" precedent as
  `includeAppearanceLegend`), with a new `drawRadialChart` canvas function
  slotting into `exportOverlays.ts`'s existing per-frame compositing
  pipeline.

**Verified live in the browser** (Hospital project, real IFC model):
opened the panel, created a chart, saw it render in-viewport with a live
"0%" ring, dragged it to a new corner, reloaded the page, and confirmed the
position round-tripped through the backend correctly.

**A real, reproducible bug caught the hard way — running two `pytest`
sessions against the same test database concurrently deadlocks Postgres**:
a full-suite run reported 150 failed/8 errors, every one of them in
scheduling/CPM/reschedule/variant tests this session never touched. The
actual error was `psycopg.errors.DeadlockDetected` on `schedule_subprojects`
— two different Postgres backend processes blocking each other. Root
cause: a second full-suite run had been started (to double-check) before
the first one had actually finished, and `conftest.py`'s own autouse
`_truncate` fixture runs a `TRUNCATE ... CASCADE` after *every single test*
— which collides badly with a second session's concurrent queries against
the same shared `prosotapmo_test` database. Confirmed directly by checking
`pg_stat_activity` for lingering connections, then running the suite a
third time, alone, once the other session had genuinely finished: clean,
814 passed, 1 failed — and that one failure
(`test_dashboard_baseline_comparison.py::test_schedule_spi_uses_baseline_vs_current_schedule_linked_cost_data`,
`baseline_spi_first` reads `None`) is pre-existing, in a file this session
never touched (confirmed via `git diff --stat` showing zero changes to it
or to `dashboard.py`/`cost_element.py`), likely a real gap in the Controls
Dashboard's SPI-vs-baseline calc worth a look in its own separate session.
**The lesson**: never run this project's backend test suite twice at once
against the shared local Postgres test DB — the resulting failures look
exactly like a real regression (specific, reproducible, deterministic) but
are actually pure lock-contention noise; the tell is that every failure
clusters in files unrelated to whatever was just changed.

Committed and pushed per Maro's own explicit request (heading out for two
days) once the clean single-session suite confirmed nothing was broken.

## 2026-08-03 — Timeline Strip HUD, WBS scoping shared across two widgets,
and a Zone "Sweep" pie-wedge reveal

**Timeline Strip**: a second Synchro-style HUD overlay, per Maro's own
reference screenshot — a horizontal year/month strip (bracketed year
labels over single-letter month ticks) with a live playhead box over the
active month. Confirmed with Maro up front (via clarifying questions)
that this is a genuine singleton — one per project, not a creatable list
like Radial Chart — so `TimelineStrip` (`backend/app/models/timeline_strip.py`)
mirrors `ProjectLetterhead`'s own "one row per project, GET-or-default,
PUT-upserts-the-whole-row" shape instead: no create/delete/list endpoints
at all, `get_or_default` returns real defaults with `id: None` if nothing's
been saved yet so the frontend never has to special-case "not configured."
`TimelineStripHud.tsx`'s month/year layout math (`buildMonthCells`/
`groupByYear`) is exported and reused directly by `exportOverlays.ts`'s own
`drawTimelineStrip` for Capture/Export Video — one implementation of the
layout math for both the live DOM render and the canvas export render,
same precedent this file's other `drawXxx` functions already follow for
Gantt/Table.

**WBS scoping, shared** — while confirming Timeline Strip's date range
should auto-derive from the schedule, Maro also asked for an optional
"scope to one WBS branch" filter (alongside the existing UDF-value filter),
*and* asked for the same WBS option to be retrofitted onto the already-
shipped Radial Chart. Rather than building two separate filter systems,
generalized Radial Chart's own `matchingActivityIds` (UDF-only) into a
shared `frontend/src/modules/fourD/scheduleScope.ts`: `ScopeMode = 'all' |
'udf' | 'wbs'`, `resolveScopeActivityIds` handles all three. This codebase
has no separate WBS-dictionary table (per `activity.py`'s own docstring:
"the activity list *is* the WBS, MS Project style") — a WBS node is just
an `Activity` row with `activity_type === 'wbs_summary'`, and the subtree
is a plain `parent_id` walk. The backend already had exactly this walk
(`app/services/activity.py`'s own `_subtree_ids`, used by
`scheduling_quality.py`'s `scope_subproject_id` filtering) — ported the
same idea client-side (`scheduleScope.ts`'s `wbsSubtreeActivityIds`) since
Activities are already fully loaded in memory wherever these widgets run,
rather than adding a new backend endpoint. One real bug avoided by
checking `computeScheduleRange`'s own convention first: a WBS summary row
itself has to be excluded from the returned matching-ids set, or its own
roll-up date span would double-count on top of its children's spans in the
duration-weighted progress average.

Built a shared `ScopeFilterFields.tsx` component (the mode selector + UDF
field/value dropdowns + a WBS-node `ActivityPicker`, reusing that existing
searchable-activity-picker component as-is, filtered to `wbs_summary`
rows) so Radial Chart's and Timeline Strip's panels can never have their
scope UIs drift apart from each other.

**Font size controls** — a follow-on ask ("give text size controls for
the font"), clarified via a quick question to mean all three of the
widgets actually being touched this session: `Zone.label_font_size`
(replacing a value hardcoded to 15 at two call sites in `ZoneGizmo.tsx`),
`RadialChart.font_size`, `TimelineStrip.font_size` — same "one field
covers title+percentage text" precedent Radial Chart's existing
`text_color` already established, so no separate title-vs-body size field
was added without being asked for one.

**Zone "Sweep" reveal** — per Maro's own crane-clearance reference
screenshot (circular zones filling in as a pac-man-style pie wedge from 0°
to a full circle), a third `animation_mode` alongside the existing
`'draw'`/`'flash'`, circle-shape-only. Unlike `'draw'`/`'flash'` (which
only ever animate opacity or a border line's *length*), the wedge angle
itself *is* the reveal, so `zoneGeometry.ts`'s `buildZoneShapeGeometry`
gained a `sweepAngle` param (default a full 2π, so every existing call
site is unaffected) — below a full circle, `THREE.Shape.absarc` needs an
explicit leading `moveTo(center)` + trailing `closePath()` to turn the
bare arc into a real filled wedge (a plain `absarc()` call with no prior
`moveTo`, which is what the original full-circle code already did, just
traces the circumference on its own — that's *why* the existing code
never needed one). `ZoneGizmo.tsx` rebuilds this wedge geometry every
frame during the reveal and swaps it onto the fill mesh imperatively (a
new `sweepGeometryRef`, explicit per-frame `.dispose()` of the *previous*
frame's geometry — same manual-disposal discipline the file's existing
live-vertex-drag cleanup already established, just per-frame instead of
per-unmount, since a sweep genuinely needs a fresh
`THREE.ShapeGeometry` every tick rather than just moving vertices in place
the way a drag does).

**Verified live in the browser**, though only partially — the available
test project ("tht") had zero scheduled activities, so the Timeline
Timeline's own "No dated activities yet" empty state blocked any live
playhead/sweep-animation check. What *was* confirmed: the "Sweep" option
only appears for circle-shape zones and persists correctly via PATCH with
no console errors; the Timeline Strip panel loads with exactly the
backend's own defaults (900×56px, font size 11); switching its Scope
selector to "WBS Node" correctly swaps in the `ActivityPicker`; and the
live HUD's own "No scheduled activities in scope" empty-state message
renders exactly as coded when `computeScheduleRange` returns null. The
actual mid-sweep wedge shape and a real cross-domain playhead still need
checking against a project with real dated activities (e.g. Hospital).

**A second, unrelated pre-existing test failure found the same way as
last session's SPI bug** — `test_dashboard.py::test_lookahead_flags_incomplete_predecessor_and_respects_window`
also fails on a clean single-session run (825 passed, 2 failed total,
both confirmed via `git diff --stat` to be in files untouched this
session). The test's own comment assumes an activity with no explicitly-
set `start` is never a lookahead candidate, but creating an
`ActivityRelationship` in the test now triggers a real CPM recompute that
assigns that "predecessor" a genuine computed `start` of its own (it's a
real member of the dependency network) — making it newly eligible. Logged
alongside the SPI bug in the Controls Dashboard project memory for a
dedicated future session, not fixed here (out of scope for this session's
actual asks).

## 2026-08-03 (later still) — Cinematic Cameras, a full dark-mode pass,
and two Capture/Export Video quality fixes

**Cinematic Cameras** — per Maro's own framing ("thinking of a preview of
the camera passepartout like in blender... add separate cameras and play
the animation and see the transitions"), a new named, keyframeable
`Camera` entity (`backend/app/models/camera.py`, `api/cameras.py`,
`services/camera.py`) distinct from the existing `CameraView` bookmark (a
one-shot "jump to this pose," no lens settings, no timeline binding). A
`Camera` row only ever stores its *base* pose/lens (`base_position_x/y/z`,
`base_target_x/y/z`, `base_focal_length`, `base_clip_start/end`) —
position/target/lens *over time* aren't new columns at all, they're
`ElementKeyframe` rows with `source_kind="camera"` and
`element_ref=str(camera.id)`, reusing the exact same generic
per-field/per-date scalar keyframe store (and its existing
linear-interpolation playback) that mesh transforms and annotations
already use, rather than inventing a second keyframing system.
`KeyframeField` grew six new literals (`target_x/y/z`, `focal_length`,
`clip_start`, `clip_end`) to carry this.

Aims via a look-at target point rather than full 6DOF rotation (same
convention `CameraView` already used) — easier to keyframe smoothly, at
the cost of no independent camera roll, confirmed acceptable for v1. Focal
length is stored in millimetres against an assumed 36mm full-frame sensor
(Blender's own default) rather than raw fov, converted at render time via
`cameras.ts`'s `fovFromFocalLength`; lens shift (Shift X/Y) was
deliberately left out of v1 as a rarely-animated architectural correction.

**Passepartout preview** (`PassepartoutOverlay.tsx`) — a Blender-style
dimmed border showing exactly what falls outside the active Camera's
output frame, rendered as a plain HTML overlay on top of the viewport (not
inside the R3F `<Canvas>`) whenever a Camera is being looked through.
Reuses the project's own Capture/Export Video output resolution as the
frame's aspect ratio (one source of truth for "what will actually render,"
rather than a separate per-camera aspect field). Sized in JS off the
container's live `clientWidth`/`clientHeight` rather than a pure-CSS
`aspect-ratio` trick, since `aspect-ratio` only ever constrains one
dimension at a time once both are already definite — it can't express
"contain-fit a fixed-aspect box inside an arbitrarily-sized flex parent"
on its own.

Cameras now surface as their own actor row (Location/Target/Lens
sub-tracks) in the Animation Timeline — their keyframe list respects the
existing Date/Seconds/Frames display toggle, and clicking a keyframe seeks
the timeline to it, same as every other animated actor.

**Full dark-mode pass** — extended `dark:` Tailwind variants across the
remaining page-content components (dashboard, costs, ICD, risk, scheduling
modules) that the original theming pass had missed, plus
`ResettableNumberInput` fields. One real root-cause fix along the way:
Tailwind's Preflight never sets a `color` on `<body>`, so any element with
no explicit `text-*` class (plain `font-medium`/`font-semibold`
value/label text, not just headings) was always falling back to the
browser's default black — invisible against a dark panel background.
Rather than hunting down every bare-text span across 100+ components
(unwinnable whack-a-mole), fixed it once at the source:
`html.dark body { color: #E6EDF7 }` in `index.css` — a class selector on
any individual element is still more specific than this inherited body
color, so already-themed muted/secondary text is untouched; this only
fixes text that was never explicitly colored at all.

**`BaselineViewportPane.tsx` → `ComparisonViewportPane.tsx`** rename — the
pane had outgrown its original name; its `dateField` prop already followed
the pane's own content mode (`'live'` for collection/scope modes matching
the main viewport's current dates, `'baseline'` only for actual baseline
mode) rather than being hardcoded to `'baseline'`. Caught one real bug
while touching the file: it ran `frameloop="always"` unconditionally
regardless of whether the 4D tab itself was even visible, unlike the
primary `Viewport3D` which already drops to `frameloop="never"` while
hidden — a gap that only gets worse the more comparison panes a user has
open at once. Now gated the same way.

**Two Capture/Export Video quality fixes**, filed back-to-back after Maro
reported exports still looking soft even at the highest quality setting
("not blender levels, not even eevee... still very low level... consider
gpu rendering"):

1. *Render-buffer undersizing* (`a5224e8`) — the internal WebGL render
   buffer was capped at a flat 4x on two independent, stacked axes: the
   supersample ratio itself, then `devicePixelRatio * that ratio` again.
   On any scaled/Retina-class display (`devicePixelRatio` 2), the second
   cap could bite before the first one's headroom was even used, so the
   real rendered buffer often came out *smaller* than the requested output
   resolution — `drawCoverFit` then had to upscale it via a plain bilinear
   stretch to hit the exact requested pixel count. The file's dimensions
   said "4K"; a meaningful share of its actual pixels were interpolated
   blow-up, not rendered detail. Fixed by computing the multiplier against
   an absolute pixel target (does `cssWidth * devicePixelRatio *
   multiplier` actually reach `resolutionWidth`?) instead of a plain
   ratio, capped against the live `WebGLRenderer`'s own queried
   `capabilities.maxTextureSize` rather than a guessed constant — quality
   is now bounded by actual GPU capability, not an arbitrary "4".

2. *Missing bitrate* (`dbcc74d`) — `MediaRecorder` was constructed with no
   `videoBitsPerSecond` at all, so it fell back to the browser's own
   conservative default heuristic (tuned for "good enough for a web call,"
   not a quality export) — visible as banding in gradient sky backgrounds
   and blocky macroblocking, independent of and on top of bug #1. Now
   requests 0.2 bits/pixel/frame (floored at 2 Mbps so a small 720p export
   isn't starved, ceilinged at 100 Mbps so a huge custom resolution
   doesn't request a bitrate no browser would honor), comfortably in
   high-quality H.264 encoder-preset territory versus the ~0.05–0.1
   typical real-time/streaming defaults. **Verified live**: a re-export of
   the same scene came out visibly sharper with no banding, at roughly 5x
   the bitrate of the same clip before the fix.

## 2026-08-19 — "Site Context": Google Photorealistic 3D Tiles, three
designs deep before landing — three.js embed, then a real CesiumJS panel,
then back to a three.js embed for real

**The ask**: bring Google's Photorealistic 3D Tiles into the 4D module as
real-world site context around an imported model, pointing at Cesium's
own `cesium.com/learn/3d-tiling` page. First read of that page was "OGC
3D Tiles is a data format, not an engine mandate" — so design #1
(researched, planned, partly built) piped the tiles into the *existing*
react-three-fiber `<Canvas>` via `3d-tiles-renderer` (three.js-native,
npm), reasoning that adopting the full CesiumJS engine would mean a
second renderer the existing BIM viewport — camera, gizmos, Animation
Timeline, batched IFC rendering, Capture/Export, ~114 files deep — can't
share a WebGL context with.

**Design #2 — Maro corrected this mid-build** ("i want cesium
incorporation mind you, not just the google 3d tiles etc"), then linked
Cesium's own 2023 post on Google tiles becoming natively available
through Cesium ion/CesiumJS. Asked directly which of several very
different things "Cesium" could mean (the full engine as its own view?
Cesium ion as a swap-in data source behind the already-installed
three.js loader? both, staged?) rather than guessing — a real
architectural fork, not a wording preference. Answer: real CesiumJS, as
its own dedicated Site/GIS panel (`CesiumSitePane.tsx`), shown
*alongside* the BIM viewport rather than fused into its scene.

Built it fully: `cesium` + `vite-plugin-cesium` (Vite integration for
CesiumJS's own static Workers/Widgets/Assets, a genuinely different class
of dependency than a normal npm package), `Cesium.
createGooglePhotorealistic3DTileset({ key: apiKey })` using the existing
Google Maps Platform key directly (confirmed from CesiumJS's own
TypeScript defs, not assumed, including the one real ToS detail buried in
that function's own doc comment — Google's tiles may only be used
alongside the Google geocoder, so `onlyUsingWithGoogleGeocoder: true`
had to be passed explicitly), `Viewer` built with `baseLayerPicker:
false`/`baseLayer: false` and no terrain override so it never touched
Cesium ion at all. Attribution was free — `Viewer`'s own built-in credit
container. **This actually worked** — verified live, a real screenshot of
Buckingham Palace rendering correctly.

Also built, prompted directly by Maro ("unable to put my key... the user
experience going to notepad to do all of that and back is not good"): a
new `AppSettings` singleton table (`backend/app/models/app_settings.py`,
`GET`/`PUT /api/v1/site-context/tiles-key`) so the Google Maps Platform
key is editable from inside the product itself instead of a server
`.env` edit + restart — a genuinely new pattern for this codebase (every
other backend secret up to now was `.env`-only, e.g. `auth0_domain`).

**Design #3 — seeing it live is what actually surfaced the real
requirement.** Maro's response to the working Cesium panel: *"i wanted it
in the og viewport. this new viewport doesnt have features"* — Select
All, Box Select, Isolate, Capture, Export Video, the camera gizmo, all
visible in his own screenshot's main-viewport toolbar, none of them
reachable from the bare Cesium panel. Not a missing feature — a hard
limit of running two separate WebGL engines side by side, explained
plainly rather than tacked on as a footnote, then confirmed directly:
drop CesiumJS, embed tiles as a real object in the main viewport instead
(back to design #1's engine, this time armed with a working key/UI
already proven out).

**What carried across all three designs unchanged**: `AppSettings` + the
`GET`/`PUT /tiles-key` endpoints — the key-in-the-product UX Maro asked
for is completely engine-agnostic, needed zero rework. What got deleted
and rebuilt each time `SiteContext` itself: first shipped with two full
calibration points (local xyz + lat/lon each) + a `recenter_offset`
drift-correction trio, for design #1's "derive a full transform from two
clicked points" plan; simplified to just `lat`/`lon`/`label`/
`camera_height_m` for design #2 (a standalone camera-flyover panel needs
one anchor, not a calibration transform); simplified again for design #3
to `lat`/`lon`/`label`/`offset_x/y/z`/`offset_yaw_deg`/`scale` — a
real-world recentre plus a *manual numeric nudge*, deliberately not
re-adding the two-point calibration math design #1 originally planned.
Each revision was a straight drop-and-recreate migration (nothing
committed or depended on the columns yet) rather than a chain of
ALTERs, except the final one — by then `AppSettings` existed as a later
migration on top, so this one really did have to be a proper `ALTER
TABLE` (`op.drop_column`/`op.add_column`), the first migration in this
whole arc that couldn't just be rewritten from scratch.

**The real technique, verified against the library's own source before
trusting it** (`node_modules/3d-tiles-renderer/src/three/renderer/math/
Ellipsoid.js`): `Ellipsoid.getEastNorthUpFrame(lat, lon, height, target)`
returns a matrix in **X=East, Y=North, Z=Up** — not three.js's native
Y-up — a real detail that would have been easy to get wrong by assuming
Y-up like everything else in this codebase. Inverting that matrix and
assigning it directly to the tileset's own `group.matrix` (with
`matrixAutoUpdate = false`) recentres the whole globally-rooted tileset
so the saved lat/lon lands at local origin instead of the real ECEF
distance from Earth's centre — the standard technique for placing a
globally-rooted tileset near a point of interest. `SiteTilesLayer.tsx`
wraps this in `axisCorrectionRotation('z', upAxis)` (not `'y'` —
because of that X/Y/Z convention above) matching every other layer in
`Viewport3D.tsx`'s own "each layer self-wraps in its own axis-correction
group" convention, with the manual offset/yaw/scale nudge as an outer
group on top. Re-applied on the tileset's own `'load-tileset'` event
(not just once) since a tileset's `3DTILES_ellipsoid` extension can
override `tiles.ellipsoid` after load — the same defensive pattern
`3d-tiles-renderer`'s own `EastNorthUpFrame` r3f component already uses
internally, found by reading that component's source rather than
assumed.

**Attribution needed zero custom code again**, differently this time —
`3d-tiles-renderer/r3f` ships a ready-made `TilesAttributionOverlay`
component (reads live attributions off the tiles renderer, must be a
child of `<TilesRenderer>`), so despite losing Cesium's own automatic
credit container, no hand-built overlay was needed either.

**Numeric nudge fields, not a drag gizmo** — `SiteContextPanel.tsx`'s
offset/yaw/scale controls are plain typed number inputs, not the
existing Move gizmo. A deliberately smaller v1: wiring `TransformControls`
to a layer that isn't a tracked "imported object" is real additional
scope, left as a named follow-up rather than attempted here.

**Bundle size, tracked through all three designs** — this app has an
active deploy-size discipline (177MB→29MB, an earlier session). Design
#2's Cesium build was dynamically imported and confirmed (via `npm run
build`) to add a separate `dist/cesium/` static payload (~14MB) fetched
only on demand; removing it in design #3 confirmed the deploy dropped
back to exactly 29MB, `dist/cesium/` gone entirely.

**What's genuinely unverified**: no browser extension was connected in
this session (`tabs_context_mcp` failed — "Browser extension is not
connected"), so despite having a real, already-saved API key sitting in
the database from design #2's testing, the final three.js-embedded
version has never actually been watched rendering a tile. Confirmed only
as far as static checks can reach: backend tests pass (7 for
`site_context`, full suite otherwise unchanged), `tsc --noEmit` clean,
`npm run build` succeeds with the expected chunk/size profile. The
recentre-matrix technique is standard and read directly off the real
library source rather than assumed, but "compiles and matches the docs"
is not the same as "renders correctly" — needs Maro's own in-browser
check, same as design #2 did, before this is trustworthy enough to
commit.

## 2026-08-19 (later still) — Site Context goes live (two real bugs,
both root-caused from library source, not guessed), then a Dynamic Sky
feature built, fixed twice, and fully reverted

**Site Context verified live, in two rounds, against two real bugs** — no
browser extension was ever available this session, so all of this was
diagnosed purely from what Maro pasted back (console traces, screenshots)
plus reading the actual library source, never by reproducing it directly.

1. *"Cannot read properties of null (reading 'removeEventListener')"* —
   first hit opening the Site Context panel. Root cause: this app runs
   `React.StrictMode` (`main.tsx`), which deliberately mounts → tears
   down → remounts every component once in dev specifically to surface
   exactly this class of bug. `<TilesRenderer>`'s own internal cleanup
   (a *child* effect) disposes the tileset before `SiteTilesLayer`'s own
   effect (a *parent* effect, cleaning up later per React's child-before-
   parent unmount order) got to call `tiles.removeEventListener` on it.
   Fixed by wrapping that one call in try/catch — the object's being torn
   down regardless, a failed best-effort unsubscribe isn't worth crashing
   the module over.
2. That fix didn't turn out to be the real blocker — tiles still didn't
   render, and Maro sent a real console trace: `GET .../files/....glb
   400 (Bad Request)`, throwing inside `3d-tiles-renderer`'s own
   `GoogleCloudAuth.js` (`TypeError: Cannot read properties of undefined
   (reading 'content')`, inside its own `getSessionToken`/
   `TraversalUtils.traverseSet`). Read that file directly rather than
   guess: its session-token bootstrap (walking the root tileset response
   for a `content.uri` carrying `session=`) throws against the real
   Google API, and — genuinely worse — once that first parse fails,
   `sessionToken` stays `null` forever, so *every* later request
   (including binary `.glb` tiles) re-enters the same broken path.
   First fix attempt dropped session tokens outright (a
   `SimpleGoogleTilesAuthPlugin` doing plain `?key=` auth) — fixed the
   crash, but the `400`s on `.glb` specifically proved Google's tile-
   *content* endpoint genuinely requires the session (only the tileset
   *structure* JSON tolerates a bare key) — so the real fix was a
   from-scratch, recursive, null-safe reimplementation of the same
   session-extraction the library was attempting, not skipping it.
   **Confirmed live**: a real, detailed aerial render of Buckingham
   Palace and the surrounding streets, using the exact key already saved
   via `AppSettings` from the earlier Cesium-panel testing.

**Then: "allow me to switch to cesium weather/time controls. its using
the hdr/white background alone."** Scoped directly with Maro (not
assumed) to "time-of-day sun + basic sky conditions" over "full weather
simulation," given a plain `AskUserQuestion` — reused `@react-three/drei`'s
existing `Sky` (no new dependency) plus a new `computeSunFromTimeOfDay`
day-arc feeding the same `computeSunPosition`/`directionalLight` pipeline
`sunAzimuth`/`sunElevation` already drove. Two more real bugs, again
found by reading source rather than guessing:

- *"no change when hdr is off"* — `three-stdlib`'s `Sky.js` hardcodes a
  shader uniform `up: vec3(0,1,0)`, always Y-up, regardless of any
  rotation applied to the mesh — a uniform isn't part of the vertex
  pipeline a wrapping `<group>` rotation touches, unlike real geometry.
  This app defaults Z-up, so the sun position being fed to the shader was
  on the wrong axis entirely from the shader's own point of view. Fixed
  by computing a *second*, always-Y-up sun position specifically for
  `<Sky>`'s own `sunPosition` prop, keeping the mesh's own
  `axisCorrectionRotation` wrapper for visual orientation same as every
  other Y-up-native layer in this file.
- *"it comes out off with time of day change"* (a hard light/dark seam,
  not a smooth gradient) — drei's own `Sky` (`Sky.js`) never repositions
  its box geometry at all; it sits fixed at world origin, scaled to a
  flat 1000-unit radius. This app's camera can legitimately end up
  hundreds or thousands of units from origin (Site Context's real-world
  tiles span whole city blocks) — once the camera drifted near the edge
  of that fixed box, what was visible was the box's own corner, not a
  continuous atmosphere. Fixed with a `SkyFollowsCamera` wrapper
  (`useFrame` copying `camera.position` onto the group every frame — the
  one thing every real skybox has to do that this component doesn't) and
  sizing the box to `clipEnd * 0.95` so it stays just inside the far
  plane without ever occluding distant tiles.

**Then: "NOT IMPRESSED WITH DYNAMIC SKY/TIME OF DAY..just color changes,
no clouds etc."** — real, if uncomfortable, feedback that the earlier
scoping call (time/lighting only, no clouds) was the wrong one in
hindsight, even though it was confirmed explicitly beforehand. Added real
drifting cloud puffs via drei's own `Cloud`/`Clouds` (billboard-based,
`speed`-driven drift, count/density/colour keyed to Clear vs Overcast) —
texture downloaded and self-hosted at `public/textures/cloud.png` rather
than left pointed at drei's own default third-party CDN, same "no network
dependency beyond our own server" precedent `DEFAULT_ENVIRONMENT_URL`
already set.

**Then: "its horrible, remove sky mode and sky condition. hdr alone will
suffice for now."** Full revert, same session — `skyMode`/
`timeOfDayHours`/`skyCondition` out of `ViewerSettings`,
`computeSunFromTimeOfDay`/`SkyFollowsCamera`/`CLOUD_LAYOUT`/the `<Sky>`/
`<Clouds>` JSX all deleted from `Viewport3D.tsx`, the Sky Mode/Sky
Condition UI removed from `PropertiesPanel.tsx`, `public/textures/`
deleted. Confirmed via `git diff --stat` afterward that both
`viewerSettings.ts` and `PropertiesPanel.tsx` came back byte-for-byte
identical to their last-committed state — a genuinely clean revert, not
just a visual no-op with dead code left behind. Worth naming plainly:
every individual bug found and fixed along the way was a *real* bug,
correctly diagnosed and correctly fixed — the feature still didn't
survive contact with actually looking at it. Confirming scope explicitly
before building (as this session did, via `AskUserQuestion`) reduces
wasted work but doesn't replace watching the user's actual reaction to
the real thing; "technically what was agreed" and "what's actually
wanted once you can see it" aren't always the same, and only one of them
matters when they diverge. Site Context (the tiles themselves) was
unaffected by any of this — `git diff` on `Viewport3D.tsx` after the
revert shows only the Site Context integration, exactly as it was before
Dynamic Sky was ever started.

## 2026-08-20 — Progress Variance Detection: the backend + client-side
engine for "the schedule says complete, does the scan actually show it,"
built to a written plan after two mid-implementation scope corrections

Continuing straight from the approved plan (`piped-whistling-neumann`,
"Reality Captures: textured overlay + a precision point-cloud progress-
variance engine") — see the two prior entries in this file for how that
plan came about: Maro corrected the original "site context for the
project itself" ask twice while implementation was already underway (once
to clarify Part B was variance *detection*, not a visual overlay; once to
pin the precision data source to the point cloud, not the decimated OBJ
mesh), and explicitly said "stop implementing... analyse my texts and
create a plan first" before any of what follows was built.

**Backend, in two pieces, both mirroring existing architecture rather than
inventing new shapes:**

1. `site_capture.py` (model/schema/service/api) — a dated point-cloud scan
   upload, deliberately shaped like `Model3DFile` (one metadata row + the
   raw bytes on local disk under a new `settings.site_capture_storage_dir`,
   never `Model3DFile`'s own directory — kept separate per-kind, same
   precedent `fourd_video_storage_dir` already set) rather than `Zone`'s
   freeform-fields shape, since this table is fundamentally about one
   uploaded file's own identity. The one real design call: unlike
   `Model3DFile`'s "same name replaces the old row" convention, uploading
   a capture with an already-used name does **not** replace anything — a
   project is expected to accumulate many dated captures over time
   (`captured_at`), and Progress Variance needs to reference a specific
   one, not "whichever currently has this name." Verified with 10 new
   backend tests, including one that specifically pins down this
   "re-upload does not replace" behaviour against `Model3DFile`'s opposite
   convention, so a future reader can't assume they're the same pattern.
2. `progress_variance_test.py`/`progress_variance_result.py` — mirrors
   `clash_test.py`/`clash_result.py` closely (same "Collection resolves to
   whatever the viewport currently shows" Group A, same bulk-replace-on-
   Run-Test with matching-by-ref preserving prior review status/comment),
   but single-sided instead of a pair: there's no Group B collection, only
   `site_capture_id` — the "other side" of this test is a point cloud's
   density, not a second set of BIM elements. Added `min_points_threshold`
   as its own column (a small follow-up migration after the first one
   landed) rather than an ephemeral per-run frontend param — the plan
   itself flags this as the one number that genuinely needs real,
   repeated tuning against actual site data, so it has to be persisted and
   remembered per test, the same way `tolerance_mm` already is for
   `ClashTest`. 8 more backend tests, including the identical "re-run
   preserves review status for elements still flagged" behaviour
   `ClashResult` already has, adapted single-sided.

**A real process note, not a bug**: the very first full `pytest -q` run
this session collided with later, solo test-file runs against the same
`prosotapmo_test` database (two pytest processes hitting the same DB at
once — the exact failure mode already in this project's own standing
practice notes) and produced ~1350 spurious errors across unrelated test
files. Recognized from the pattern (mass unrelated `zones.py` failures,
not anything touching the new tables) rather than chased as a regression;
a clean, solo re-run afterward is what actually counts.

**Frontend — the client-side density-query engine (`progressVarianceEngine.ts`)
mirrors `sceneClash.ts`'s own split (pure geometry logic in the engine,
project/scene wiring in `FourD.tsx`) and reuses that file's
`resolveMembersToElements` directly rather than re-deriving Group A
resolution a second time.** The one genuinely new piece of reasoning: the
point cloud rendered in the viewport (`pointCloud.ts`'s own
`createPointCloudObject`) is *decimated* for display — up to 4M of a real
13.5M-point MatterPak scan — but density querying has to use the full,
undecimated cloud (see `pointCloud.ts`'s own header: "visual decimation
never affects Progress Variance precision"). So the engine keeps a
module-level cache of the full parsed cloud, separate from whatever's
actually in the THREE.js scene graph, and bakes the *loaded preview
object's own current `matrixWorld`* — whatever the user has manually
nudged into place with the existing Move gizmo, per the plan's own
disclosed "only as good as manual alignment" limitation — onto a fresh
copy of the full cloud's raw positions before building the spatial index
for that run. Hand-unrolled matrix math (no per-point `THREE.Vector3`
allocation) for that transform specifically, since it's the one place
13.5M-point scale actually matters for interactivity.

Also unified the two `.xyz` import paths that had drifted apart: the
original drag-and-drop "Import 3D" flow (`handleImportPointCloud`) was
built *before* `site_capture.py` existed and was explicitly session-only
("Note: ... won't survive a page refresh" — see the prior entry, written
in response to Maro's "how do i use"). Now that the real backend exists,
that same handler uploads via `uploadSiteCapture` too, so a `.xyz` dropped
in either through the file picker or the new Progress Variance panel's own
"+ Upload .xyz" button ends up as the same real, persisted `SiteCapture` —
one entry point's result, not two different behaviours depending on which
button was clicked.

**Verification this round**: `pytest -q` (solo, 18 new backend tests
passing), `tsc --noEmit` clean, `npm run build` clean. **Not yet
live-verified against Maro's own real MatterPak data or a real BIM
model** — loading a 500MB+ point cloud, manually aligning it with the Move
gizmo, and running a variance query against real building elements all
need an actual browser session and Maro's own judgement on whether the
confirmed/flagged split matches ground truth, which is exactly the "needs
a real tuning pass" step the plan itself calls out as expected, not
optional. Per this project's own standing practice, nothing from this
round is committed yet — reported back for Maro to test live first.

## 2026-08-20 (later still) — "pointcloud to ifc": vendoring Cloud2BIM, a
real open-source scan-to-BIM pipeline, rather than attempting this from
scratch

Maro's own arxiv link from earlier ([2503.11498](https://arxiv.org/abs/2503.11498))
turned out to be the point — asked directly what "pointcloud to ifc"
meant first (auto-generate real IFC geometry from a scan vs. just making
a loaded point cloud behave like an IFC element in existing panels), and
it was the former: real scan-to-BIM. Rather than attempt that from
scratch (a genuinely hard, research-level problem — wall/plane fitting,
segmentation), researched what already exists first.

**[Cloud2BIM](https://github.com/VaclavNezerka/Cloud2BIM)** (Nežerka &
Zbirovský, CTU Prague, MIT license) is that paper's own real, working
implementation — a Python pipeline that segments walls/slabs/openings
from a point cloud via density-image analysis (histogram → morphological
ops → contour detection, no RANSAC) and writes real IFC via
`ifcopenshell`. Fetched and read its actual source (not just the README)
before vendoring anything.

**Real integration obstacles, found and fixed, not just installed
blind:**
1. Cloud2BIM's own `requirements.txt` pins `open3d` — which has no PyPI
   wheels for this app's Python version (3.14; open3d tops out at 3.12) at
   all. Read every `o3d.`/`import open3d` call site directly before
   assuming this was fatal: every one of them sits behind either an
   always-`False` visualization flag this app already forces off, or in a
   function (`visualize_segmented_pointclouds`) genuinely never called
   from the real pipeline. Confirmed dead code, not guessed — removed the
   import and those two spots entirely, which also sidesteps the Python-
   version problem completely (no second venv needed).
2. Several plotting calls used `plt.rc('text', usetex=True)` — real LaTeX
   rendering this server has no `latex` executable for. Forcing
   matplotlib's `Agg` backend alone wasn't enough (a first attempt still
   crashed: `Agg` avoids needing a *display*, but `usetex=True` still
   invokes real LaTeX the moment anything calls `tight_layout()`/
   `savefig()`, even headless) — the actual fix was patching every
   `usetex=True` to `False` directly; matplotlib's own built-in mathtext
   already renders the `$...$`-style labels used here without any
   external LaTeX dependency at all.
3. Found a genuine ordering bug in the **upstream** script itself: it
   calls `identify_walls()` (which unconditionally saves a debug plot to
   `images/pdf/wall_mask.pdf`, no flag to skip it) *before* the
   `os.makedirs("images/pdf", ...)` call meant to create that directory —
   only worked for the original authors because their own repo ships a
   pre-existing `images/` folder from prior runs. A genuinely fresh
   working directory reproduces `FileNotFoundError` immediately. Fixed by
   moving the directory creation earlier, before the loop that needs it.

**Verified end-to-end against a real synthetic room**, not just "the
script exited 0": built a proper 4m×3m×2.5m box (floor, ceiling, four
walls, realistic ~3cm point density, not a trivial/random cloud) and ran
it through the actual vendored subprocess path. Correctly detected all 4
walls, both slabs (floor+ceiling), and 1 enclosed space — parsed the
output with `ifcopenshell.open()` and asserted real entity counts, not
just file existence. The same fixture now backs a real pytest test
(`test_cloud2bim.py`), including a re-run-replaces-prior-result test
(same convention as every other "re-generate this" feature this session)
and both real error paths (wrong capture kind, unknown capture).

**Architecture**: runs as a genuine subprocess (`python cloud2entities.py
config.yaml`), not an in-process import — a crash or hang inside ~4000
lines of someone else's algorithm should never be able to take down this
app's own server process — in a fresh temp directory per call (the
vendored script's own scratch/log files use hardcoded relative paths
everywhere, so real isolation across concurrent requests comes entirely
from that per-call `cwd`, same reasoning as the E57 conversion's own temp
handling earlier today). `run_in_threadpool`, same reasoning as every
other genuinely CPU-bound backend call added today. The result registers
as a normal `Model3DFile` (`kind='ifc'`) — loads through this app's
existing IFC import/viewer pipeline with zero new frontend rendering
code, just a "Generate IFC" button that downloads the result and hands it
to the same `handleImportIfc` every other IFC restore already uses.

**Honestly still unproven**: `pc_resolution`/`grid_coefficient` are fixed
defaults (0.02m / 5), not yet tuned against a real MatterPak-scale point
cloud or Maro's own real building data — same "one number that genuinely
needs a live tuning pass" pattern the Progress Variance threshold already
went through. The synthetic test room proves the *pipeline* works
correctly end-to-end; it doesn't prove the *defaults* are right for real,
messier, larger scan data. `pytest -q` (35/35 across the whole Reality
Captures test family), `tsc --noEmit`, and `npm run build` all clean.

## 2026-08-20 (later) — E57 as a real second Reality Captures input path,
via a genuine spike rather than trusting the plan's own earlier "thin,
unverified" read of the ecosystem

The plan explicitly deferred this ("Add three-e57-loader as a second
input path once the .xyz-based core is proven, as a real spike... rather
than building on an unverified dependency from the start") — with the
`.xyz` engine now built and reported for Maro to test, this picked that
spike up for real, not by re-reading the same blocked doc pages from
before.

**Fetched `web-e57`'s actual npm registry README directly** (the earlier
attempts at its GitHub page had 404/403'd) — it's a real, self-contained
WASM build (wasm-bindgen output, zero other dependencies) exposing one
function, `convertE57(bytes: Uint8Array, format: string): string`, that
converts an E57 file's bytes straight into the *same* `x y z r g b` text
`pointCloud.ts`'s own `parseXyzFile` already handles — meaning the
integration is genuinely one conversion step in front of the already-
built, already-verified `.xyz` pipeline, not a second parser to write and
trust.

**Two real bundling problems, found by actually trying to build, not by
reading docs**:
1. `web-e57`'s wasm-bindgen glue does a raw `import * as wasm from
   './e57_bg.wasm'` (the in-progress "ESM integration for WebAssembly"
   proposal) — Vite's default pipeline doesn't support this at all
   (`[vite:wasm-fallback] ... Use vite-plugin-wasm`). Fixed by adding
   `vite-plugin-wasm`.
2. That plugin's own generated glue calls a real top-level `await` to
   instantiate the module — esbuild rejected it under this project's
   prior (unset, defaulted) build target. The standard fix,
   `vite-plugin-top-level-await`, itself crashed with an internal SWC
   error (`missing field 'type'`) against this project's installed
   `@swc/core` version — a genuine plugin/toolchain incompatibility, not
   a config mistake. Rather than chase a pin-and-hope fix for a plugin
   that isn't actually needed here, bumped `vite.config.ts`'s own
   `build.target` to `esnext` directly — a reasonable call for an internal
   tool run in one modern browser, not a public site needing legacy
   support — which resolved it with one line instead of a second
   dependency.

**Verified the WASM itself actually runs, independent of any bundler
concern**, via a direct Node test against `web-e57`'s own documented
Node API: `convertE57(new Uint8Array([1,2,3,4,5]), 'XYZ')` threw `"Failed
to open E57 file: Failed to read E57: Failed to read E57 file header"` —
a real, specific header-validation error from the actual parser, not a
generic crash or "module not found." That's meaningfully different from
"it didn't throw an unhandled exception" — it proves the parser inside
the WASM binary is doing genuine work, not silently no-op'ing.

**What's still honestly unverified**: parsing an actual, valid `.e57`
file — there wasn't one in hand this session (the local MatterPak folder
only had `cloud.xyz`, no `.e57` export), so this needs a real file from
Maro before the E57 path is trusted for real project data, same as the
`.xyz` engine itself still needs live confirmation. `frontend/src/modules/
fourD/e57.ts`'s own header states this plainly rather than implying more
confidence than the spike actually earned.

Wired into both existing upload paths (drag-and-drop "Import 3D" and the
Progress Variance panel's own "+ Upload Scan", now accepting `.e57`
alongside `.xyz`) — `SiteCapture.kind` already had an `'e57'` value in its
schema from Task #19's own design (see that migration's own comment on
why), so no backend change was needed at all, just the frontend's
conversion step and file-picker/accept updates. `tsc --noEmit` and `npm
run build` both clean with the new dependency and Vite config in place.

## 2026-08-20 (later still) — that E57 path immediately hit real scale, so
it moved server-side within the hour: "File too large... 14.4gb"

Maro tested live almost immediately after the E57 spike above landed —
with his own real export, `cloud_0.e57`, a 105-scan, 14.4GB MatterPak
capture (a single-scan MatterPak `cloud.xyz`, for comparison, runs
~500MB). Two real problems, in order:

1. **Hit `site_capture.py`'s own upload cap first** (1GB, sized for the
   `.xyz` case) — a plain "raise the number" fix, but the real number
   needed asking about rather than guessing (asked directly; answer:
   `C:\Users\Maro\Downloads\mp_e57_Heartland_HD_JbFwgbfNDio\cloud_0.e57`,
   confirmed 14,742,827,008 bytes on disk). Raised to 20GB — real headroom
   for that file, not an arbitrary round number.
2. **The bigger problem, caught before Maro hit it rather than after**:
   the E57 spike's own browser-side conversion (`web-e57`'s `convertE57`)
   holds its *entire* converted output as one JS string before handing it
   to `parseXyzFile`. A 14.4GB, likely 300-800M+ point export converted
   that way could easily be 10-20GB+ of text sitting in one browser tab's
   memory at once — a near-certain crash or hang, not a slow-but-working
   path. This wasn't a hypothetical worry: reading the file's own header
   (`pye57`, see below) confirmed **105 separate scans**, ~5-6.5M points
   each — genuinely an order of magnitude beyond what the spike was ever
   tested against.

**Fix: move E57->XYZ conversion server-side entirely**, not patch the
browser path to cope. Researched `pye57` (wraps `libE57Format`, the real
C++ reference E57 implementation) directly rather than assume it would
work: confirmed a prebuilt wheel exists for this exact Python version (no
compiler needed), confirmed it actually opens and reads Maro's real file
(`scan_count: 105`, `point_count: 6480000` for scan 0 alone — read in
under a second), and confirmed `read_scan()` (not `read_scan_raw()`)
already applies each scan's own registered pose automatically, so
concatenating every scan's output lands in one correctly-merged
coordinate frame with no manual rotation/translation math needed.

New `e57_convert.py` reads and writes **scan-by-scan** (never the whole
multi-hundred-million-point file in memory at once — confirmed against
the real per-scan point counts above), converting each scan's own
`cartesianX/Y/Z` + `colorRed/Green/Blue` into the exact same `x y z r g b`
text `parseXyzFile` already streams — so once converted, a capture is a
completely ordinary `.xyz` capture from every downstream consumer's point
of view, no special-casing needed anywhere else. Wired behind a new,
explicit `POST /api/v1/site-captures/{id}/convert` endpoint (not automatic
on upload — a real multi-scan conversion can take minutes, and
`run_in_threadpool` keeps that from freezing every other request on the
server for the whole time, but it's still one long synchronous HTTP call,
not a background job with polling — a deliberate, disclosed simplicity
trade-off for a rare, explicit, one-time-per-capture action). The original
`.e57` is deleted once conversion succeeds, `kind` flips to `'xyz'` — a
14GB+ source plus a comparable-or-larger text output would otherwise
roughly double the disk cost of every large capture for no ongoing
benefit.

**Verified genuinely end-to-end**, not just "the function ran without
throwing": a new backend test builds a real (if tiny) `.e57` file with
`pye57`'s own writer, uploads it through the actual API, calls the new
`/convert` endpoint, and asserts the downloaded result is exactly the
expected `x y z r g b` text — round-tripping through the real
`libE57Format` binding on both ends, not a mocked stand-in for one. Also
manually verified against Maro's own real file directly (header read,
one real scan's data read and inspected) before writing the conversion
loop, not just against the synthetic fixture.

**The E57 spike's own browser-side work (`e57.ts`, `web-e57`,
`vite-plugin-wasm`, `vite.config.ts`'s `esnext` build target) was fully
removed**, not left dead alongside the new path — confirmed genuinely
unreachable code with real live data at real scale, not a hedge worth
keeping "just in case." The frontend's `progressVarianceEngine.ts` now
only ever loads `kind='xyz'` captures; a `kind='e57'` capture shows a
"Convert" button instead of "Load" until it's been converted, and can't
be picked as a Progress Variance test's own capture until then either
(the test-creation form filters to `xyz`-only captures with an explicit
"Convert a Site Capture to XYZ first" placeholder, rather than letting
someone create a test that could never actually run).

**Not yet run against the real 14.4GB file this session** — the backend
conversion path is verified correct against a real (if small) E57 and
against Maro's own file's *header/one scan* directly, but a full 105-scan
conversion of the actual file hasn't been executed end-to-end yet. Worth
flagging plainly: peak disk usage during that conversion will briefly be
the original 14.4GB `.e57` *plus* the converted `.xyz` (likely larger
than the source — E57's binary/compressed encoding is more space-
efficient than plain text) before the original gets deleted — real
headroom to have free on whatever disk `site_capture_storage_dir` points
at before running this for real.

---

## 2026-08-21 — "Generate IFC" hits real scale: seven real bugs found and
fixed, one genuine algorithm limit hit and parked

Maro uploaded a real single-scan E57 export, `Eka_15mm_res_E57.e57` —
232 million points, 9.3GB converted `.xyz`, a real multi-wing residential
building. Trying to actually use it (Load into viewport, then Generate
IFC) surfaced a chain of real bugs, each one only found by actually
running the thing against this real file, not by reading the code:

1. **Point cloud wouldn't load at all.** A single `Float32Array` for
   232M points' positions needs ~2.78GB — this browser's V8 caps a single
   `ArrayBuffer` at 2^31-1 bytes (~2GB), confirmed directly by probing
   allocation sizes in the browser console (2000MB succeeds, 2047MB
   throws `RangeError: Array buffer allocation failed`). Fixed by
   splitting `PointCloudData` into multiple chunks (100M points each) —
   `PointCloudIndex` and the renderer both updated to read across chunks
   transparently, no decimation.
2. **The tab froze solid while loading**, not just slowly — screenshots
   and script calls timed out with "page is busy" for the whole parse.
   Cause: `parseXyzFile`'s `await reader.read()` loop never hit a real
   macrotask boundary, so it starved the browser's own render/input loop
   for minutes straight. Fixed with a time-based `setTimeout` yield every
   ~50ms of work.
3. **Generate IFC crashed**: `shapely.errors.GEOSException: Edge
   direction cannot be determined because endpoints are equal`. The
   vendored Cloud2BIM library's own `distance_point_to_line` already
   detects a zero-length wall segment and warns about it — it just never
   actually discards the wall, so the resulting NaN silently poisons
   everything downstream until shapely hard-crashes on it. Fixed with a
   degenerate-wall filter at both places that consume the raw wall list.
4. **Generate IFC then timed out at 30 minutes.** `cloud2bim_convert.py`
   had dilution hardcoded off, feeding all 232M points through the whole
   pipeline at 15mm density when the reconstruction only targets 2cm
   anyway. Fixed by scaling dilution to file size — plus a real,
   independent bug found along the way (`load_selective_lines` split
   lines on `\t`, but every xyz file this app produces is space-
   delimited, so dilution literally could never have worked before this).
5. **Roofs came out as flat stepped boxes.** Confirmed by grepping the
   *entire* vendored library for "roof"/"pitch"/"gable"/"slope" — zero
   hits. Not a tuning gap: this library has no concept of a sloped roof
   at all, full stop. Maro's own call: accept it, don't chase it.
6. **Walls under the roof came out a few centimetres tall.** Same blind
   spot as #5, but with real consequences: a pitched roof's points span
   a wide Z-range at high density over the same footprint, so the
   flat-surface-detection code misread the whole roof as one ~3-metre
   "slab" (confirmed: 3220mm/2997mm measured vs. ~270-300mm for every
   real slab on the same building) — which then starved the storey
   underneath of its real wall height. Fixed with a sanity cap on
   detected slab thickness, anchored to the correctly-detected top
   surface.
7. **Fixing #6 exposed a genuinely cubic-time bug**: `process_
   disconnected_walls` reset its wall-splitting scan to index 0 after
   *every single split*, even though nothing before that point had
   changed. Fixed with real O(1) index bookkeeping instead — verified
   correct (exact wall length preserved on a synthetic T-junction case)
   and fast (677 synthetic walls: never finished before, 0.67s after).

**Then hit a real wall (not a bug I introduced).** With its real height
back, the storey under the roof's own dense, real wall-detection output
triggers what looks like a genuine cascade in the same wall-splitting
function: instrumented and watched live, it split off *exactly one new
wall every single iteration, for 200,000 straight iterations*, with zero
sign of converging. No real floor plan has 200,000 walls — this is
almost certainly floating-point near-duplicate points from noisy 2cm-grid
detection over a complex real storey, repeatedly re-tripping a 1e-6
tolerance check against points that are effectively the same point.
Added a hard iteration cap so this can never again run away (an earlier,
uncapped attempt consumed 18GB of memory before being killed by hand),
but the cap itself doesn't fix anything — it just stops the bleeding.
**Paused here per Maro** rather than guess at more multi-hour cycles;
full status and the two real options for fixing the cascade properly are
in memory (`project_cloud2bim_generate_ifc.md`), not duplicated here.

**Every fix above was verified against the real file directly**, not
assumed from reading the vendored code — copying the real `.xyz` into a
scratch dir and running `cloud2entities.py` directly (bypassing the API's
own 1800s subprocess timeout) so a full run's real output could actually
be inspected, repeated across several ~5-50 minute cycles as each fix
landed.

---

## 2026-08-21 (later) — Redirect: stop reconstructing a *new* IFC from
the point cloud, correlate it against the as-planned one instead

Maro's own reframing, after watching the Cloud2BIM saga above: blind
point-cloud-to-IFC reconstruction is a genuinely hard, open-ended
problem (proven the hard way, not assumed). He already has an as-planned
IFC with real elements, and a real 4D schedule linked to them — what he
actually wants is for the point cloud to say, for elements that already
exist in the plan, *how much of each one is actually built*. A
correlation/verification problem against known geometry, not a
reconstruction problem.

Planned properly (via plan mode, with an Explore agent pass over the
WBS/schedule-progress side of the app first) before writing anything —
worth calling out what that research actually found: `Activity.
pct_complete` is already the app's one canonical "actual % complete"
field, already duration-weighted-rolled-up, already feeding EVM (SPI/
CPI) and Baseline Comparison, and `ModelElementLink` already links
`activity_id ↔ (source_kind, element_ref)` — the exact identifier shape
Progress Variance's own results already use. Neither of those was known
going in; finding them turned "build a new progress-tracking system"
into "write into the field that already exists," with zero new plumbing
needed anywhere downstream.

**Built, in two layers, both verified (backend test suite + typecheck,
not yet Maro's own click-through):**

1. **Per-element scan coverage %, replacing the old binary confirmed/
   not-confirmed check.** The old check (`countPointsInBox`) counted scan
   points anywhere in an element's whole bounding box — a single stray
   point cluster near one corner "confirmed" an entire untouched wall,
   with no way to say "60% poured." New: `surfaceSampling.ts` samples
   points across the element's *own* mesh surface (area-weighted
   barycentric sampling, so a big flat face gets proportionally more
   samples than a tiny bevel triangle), and a new `PointCloudIndex.
   hasPointNear` proximity query (same cell-grid as the existing
   box-count, just walking a point's own neighbourhood) checks each
   sample individually. `coverage_percent = samples-with-scan-support /
   total-samples` — a real number, not a guess from one lucky cluster.
2. **Rolling that up into `Activity.pct_complete`.** A new endpoint
   joins a test's own results against `ModelElementLink` on `(source_
   kind, element_ref)`, averages coverage per activity, and returns it
   as a *suggestion* — current % vs. scan-suggested %, `matched_element_
   count` of `linked_element_count` so the reviewer can see how much of
   an activity's real scope was actually scanned. Deliberately
   review-and-apply, never automatic: `pct_complete` is EVM-critical and
   today PM-entered, so applying a scan suggestion is always one
   explicit per-activity click, which just PATCHes the existing
   activities endpoint — nothing else needed to change for Baseline
   Comparison/EVM to pick it up.

**Verified**: full backend suite run (859 passed, 1 pre-existing failure
confirmed unrelated — it's in schedule-SPI/baseline code this session
never touched, and was already showing modified in git status before
this session even started), plus a dedicated set of new tests for both
the coverage-% math and the activity roll-up (partial coverage stays
unconfirmed, multi-element averaging, an activity with a link this
test's own results never matched correctly staying out of the
suggestions list). **Not yet verified against Maro's own real project**
(a real as-planned IFC with real `ModelElementLink`s, a real converted
capture) — per standing practice, no commit until he confirms it
actually works end-to-end in the app itself.

---

## 2026-08-25 — Trial/beta access gate: closing off open Google sign-in

**Why this came up:** Auth0 login (Google, via `prosotapmo.uk.auth0.com`)
had been open to anyone from the start — `get_db_user` auto-provisioned
*any* authenticated caller as a full `role="admin"` user on their very
first API call, no allowlist at all. Maro had already signed in himself
via Google and didn't want that door open to anyone else while the app is
still in private trial/beta.

**What got built:** a real approval gate, not just a UI hint.
- `User` gained `status` ("pending"/"approved"), `is_super_user`, and
  three fields for what someone types on a new "Request Access" form
  (`requested_title`, `requested_organisation`, `requested_at`).
- The backend's one global auth dependency (`_auth` in `app/main.py`,
  applied to all ~78 routers) split in two: `users_router` and a new
  `access_requests_router` stay on the old "valid token only" gate (a
  pending user still has to be able to check their own status and submit
  a request), and every other router — projects, activities, the whole
  rest of the app — now requires `status="approved"` too
  (`get_approved_user` in `app/core/auth.py`). A pending user's token is
  perfectly valid; the app just refuses to do anything with it until
  approved.
- `SUPER_USER_EMAILS` (bootstrap list: `sotalouisx@gmail.com`,
  `lsota@prosota.com`) auto-approves those two on login, but it's only a
  bootstrap — day-to-day approvals happen in the DB, via a super user
  clicking Approve on a new in-app panel (Sidebar → "🔑 Access
  requests…"), not by editing the env var.

**A real bug surfaced while testing the migration, not from anything in
this session's own diff:** applying the new migration to the local dev
DB and inspecting `users` showed Maro's *existing* row had email
`user+106396340770790596527@prosotapmo.local` — a synthetic placeholder,
not `sotalouisx@gmail.com`. `get_db_user`'s first-login fallback
(`token.email or f"user+{sub}@prosotapmo.local"`) had silently fired the
very first time Maro signed in, meaning the Auth0 *access* token (the one
the backend actually decodes, for the custom `https://api.prosotapmo.com`
audience) apparently didn't carry an `email` claim — a known Auth0
quirk where a custom API audience's access token doesn't automatically
inherit the ID token's profile claims. Harmless before (nothing checked
email equality), but load-bearing now: the super-user bootstrap match is
by email, so this would have locked Maro out of his own app the moment
this shipped. Fixed two ways — `get_db_user` now refreshes `user.email`
from the token whenever a real one shows up on any future login
(self-healing, same pattern as the status/is_super_user self-heal), and
Maro's existing row got a direct one-off SQL fix to unblock testing
immediately rather than waiting on whether a future login ever supplies
the claim. Also fixed the frontend to match: the access-pending screen
was preferring the backend's (possibly-synthetic) email over the Auth0
React SDK's own `user.email`, which comes from the ID token/userinfo and
doesn't have this problem — flipped the fallback order.

**Verified**: full backend suite (804 passed; 61 pre-existing failures
confirmed unrelated — all `python-multipart` form-parsing 422s on file
upload endpoints, nothing to do with this session's changes, no
`access_pending`/403 anywhere in them), frontend typecheck clean,
migration applied to local dev DB. **Not yet verified end-to-end in a
real browser** (signing in as a second, non-approved Google account to
see the Access Pending screen, submitting a request, approving it from
Maro's own super-user account) — per standing practice, no commit until
that's confirmed working.

---

## 2026-08-25 (continued) — the access token really never has an email,
## a Deny button, and per-user project ownership + a 2-project trial cap

**Live-testing the access gate surfaced the real bug, not a fluke.**
Signing in fresh (after clearing the stale-localStorage "Missing Refresh
Token" cache, [[feedback_auth0_missing_refresh_token]]) as a genuinely
*different* Google account produced a pending row whose email was still
the synthetic `user+<sub>@prosotapmo.local` placeholder — proving the
earlier self-heal ("trust `token.email` whenever it's present") was dead
code on this tenant: the access token minted for the
`https://api.prosotapmo.com` audience simply never carries an `email`
claim here, not occasionally. Fixed properly this time: `get_current_user`
now threads the raw access token through on `TokenPayload`, and
`get_db_user` falls back to calling Auth0's own `/userinfo` endpoint with
that same access token when the JWT itself has none — the SPA already
requests the `email` scope, so `/userinfo` honours it regardless of what
the API-audience JWT carries. Only fires as a fallback (first login, or
healing an old synthetic-email row), so it stays a rare network hop, not
a per-request one.

**A UI back-and-forth worth recording**: asked to "see the email and
remove the block of unreasonable text underneath the name" in the Access
Requests admin panel, first read that backwards — deleted the
title/organisation line and kept showing the raw synthetic email string.
Corrected by Maro ("you dumbass... you deleted the useful user info").
The actual intent: keep title/org (useful), hide the *garbled synthetic
email* specifically (the "unreasonable text") rather than always
rendering `r.email` verbatim — now conditional on `!r.email.endsWith('@prosotapmo.local')`.
**Lesson**: when a fix request names one specific ugly artifact ("that
text"), don't generalize it to "the whole block it sits near."

**Added Deny** (`DELETE /access-requests/{user_id}`, super-user-only,
only valid on a still-`pending` row) — the panel only had Approve. Denying
just deletes the row rather than adding a `denied` status: nothing else
in the app needs to distinguish "denied" from "never signed up", and a
re-attempt just re-provisions a fresh pending row on next login.

**Found a second, unrelated stale-process bug** — after shipping the
Deny route, the browser kept getting 404 on the new `DELETE` endpoint.
`GET /openapi.json` on the running dev server proved the route genuinely
wasn't registered, even though the file on disk had it and `WatchFiles`
had reloaded once already (for an earlier `auth.py` edit). The reloader
had silently stopped watching after that first reload — no error, no log
line, just dead. Matches [[feedback_stale_dev_server]]: when something
that should have picked up a code change hasn't, restart the process
itself rather than trusting `--reload`.

**Per-user project ownership + cap (per Maro, same session)**: "cap the
number of projects normal users can create and use to two." Projects
had zero per-user ownership before this — `Project` had no `created_by`,
and `list_projects`/`get_project`/etc. filtered only by `org_id`, so
every user in the (single, shared) Organisation saw every project.
Clarified with Maro before building: this needed to become a genuine
per-creator visibility boundary, not just an org-wide creation cap — "as
a super user, i shouldnt have access to a normal user's project btw."
Added `Project.created_by` (FK to `users.id`, migration
`d2b3c4e5f6a7_project_ownership_cap`, backfilled to each org's own super
user since every existing project was in fact created while testing as
one), and every `projects.py` endpoint now checks
`created_by == current_user.id` alongside `org_id`, for everyone —
super users included, not just normal ones. Only project *creation* is
role-gated: non-super users are capped at 2 via a `SELECT count(*)`
guard in `create_project` and `duplicate_project` (a duplicate is owned
by whoever duplicates it, not inherited from the original, so it counts
against *their* cap); super users create unlimited.

**Explicitly out of scope, flagged not fixed**: this ownership check
only lives in `projects.py` itself. Every other router that accepts a
`project_id` (activities, risks, cost, ~70 others) still trusts it
blindly with zero ownership check — already true before this session,
unchanged by it. A determined user who already knows/guesses another
project's UUID can still hit e.g. `/api/v1/activities/?project_id=<uuid>`
directly and get real data back, regardless of who owns that project.
Closing that gap for real means auditing/gating every one of those
routers, not a follow-on to this change — flagged for Maro, not
attempted here.

**A real regression, caught before commit, not after**: the first full
suite run after adding the `created_by` NOT NULL constraint showed 63
failed instead of the documented 61-failure baseline. The extra two:
`test_resource_assignments.py` and (found via a second sweep) `test_calendars.py`
both built a second `Project` row for isolation tests via
`from app.models.project import Project as ProjectModel` — an aliased
import that an earlier `grep "Project\("` sweep across the test suite
missed, because `ProjectModel(` doesn't contain the substring `Project(`.
Fixed both, reran the targeted subset (112 passed) then the full suite
again clean (814 passed, 61 failed — matching the historical baseline
exactly, none of them touching anything this session changed).
**Lesson**: a grep sweep for "every place that constructs X" needs to
account for aliased imports, not just the class's own name.

**Verified**: full backend suite run twice (814 passed, 61 pre-existing
upload-endpoint failures both times, identical to the pre-existing
baseline — zero regressions), a dedicated 112-test subset covering every
file touched by the `created_by` change, frontend typecheck clean,
migration applied to local dev DB. Live-browser-tested this session:
real Google sign-in (after the stale-localStorage fix), the Access
Pending screen, and the Access Requests admin panel showing a real
pending request. **Not** live-browser-verified: Deny (only confirmed via
pytest + `/openapi.json` after the stale-reload restart — the one live
attempt before that fix hit the dead route and 404'd), the email
self-heal actually resolving live for a real second account (confirmed
via pytest with a mocked token only), and the whole project-cap/ownership
feature has had no live-browser pass at all yet. Per standing practice,
no commit until Maro confirms — flagging this explicitly since "commit
and push" was given as a direct instruction rather than that
confirmation.

---

## 2026-08-25 (continued) — real production incident: migrated local, not
## production, then pushed straight to `main`

**What happened**: after the branch push, Maro asked to merge to `main`
for a real production deploy ("yes live"). That deployed the new code —
which reads `users.status`/`users.is_super_user`, columns that didn't
exist until this session's two migrations — but `alembic upgrade head`
had only ever been run against the local dev database in this session,
never production. Maro immediately hit the Access Pending / Request
Access screen on his own `sotalouisx@gmail.com` super-user account on
the live site, and the whole app was very likely down for every real
user simultaneously (any `get_db_user` call would hit a raw
"column does not exist" error). **A migration is not "shipped" just
because the code that depends on it is** — `alembic upgrade head` has to
run against every database whose app code is about to change, and
pushing to `main` here does *not* do that automatically (confirmed: no
migration step in `vercel.json` or `.github/workflows/`).

**Compounded by the same email-claim bug reappearing**: even after
running the migration against production, both real accounts there were
still stuck on the synthetic `user+<sub>@prosotapmo.local` placeholder —
the exact same Auth0-access-token-has-no-email quirk from earlier this
session, this time showing that migration `c1a2b3d4e5f6`'s targeted
backfill (`UPDATE ... WHERE email IN ('sotalouisx@gmail.com', ...)`)
silently matched *zero* production rows, since production's stored email
was never the real one either. Fixed with a direct one-off UPDATE by
`auth0_sub` (a stable id across environments — same Auth0 tenant for
local and production) rather than waiting on the deployed self-heal to
fire on Maro's next request, to get him back in immediately. The second
real account there is still sitting `pending`, same as the local-dev
scenario, left for Maro to approve/deny himself now that the admin panel
actually works.

**Fixed live**, confirmed working by Maro ("it works perfectly!"). See
[[feedback_migrate_production_db]] — added as a standing rule so this
specific gap (migrate local, forget prod, deploy anyway) doesn't repeat.

---

## 2026-08-27/28 — Access Manager rename+move, current-users tracking,
## and a new Feedback ticket system

**Access Manager**: per Maro, the "Access requests" panel got renamed to
"Access Manager", moved from the Sidebar (only reachable once inside a
project) to the Project Selector page (reachable right after login,
before picking one) — still super-user-only. Extended with a "current
users" roster alongside the existing pending-requests queue: every
approved user, when they last used the app (`User.last_active_at`,
throttled to a 5-minute-stale rewrite in `get_db_user` so it doesn't turn
into a write on every single API call), shown both as a relative "3m
ago" and an absolute timestamp.

**A UI-vs-instruction mismatch worth remembering**: asked to rename it
and specified "current users... when they last accessed and how long" —
checked with Maro before building rather than guessing, since "how long"
was genuinely ambiguous (how long ago vs. tenure vs. real session
duration, the last of which this app's stateless JWT auth can't actually
track without new infrastructure). Confirmed: "how long ago", the simple
one.

**Two real bugs found live-testing the new roster, not from code review**:
1. `display_name` never self-healed the way `email` did — nested inside
   the same "does email need fixing" check, so a row whose email had
   *already* healed on an earlier login never re-triggered the /userinfo
   call needed to fix display_name too. Fixed by making the trigger
   condition check both fields independently; regression-tested
   (`test_display_name_heals_even_when_email_already_resolved`).
2. Port 8000 kept getting silently reoccupied by a truly dead process —
   `Get-NetTCPConnection` reported a PID as the listener that
   `Get-Process` confirmed didn't exist. A stale kernel socket-table
   entry, not the [[feedback_stale_dev_server]] reload issue this looked
   like at first. Fix was the same either way (kill everything on the
   port, verify empty, restart clean) but worth knowing the two look
   identical from the outside and aren't always the same root cause.

**Feedback tickets** (per Maro, modelled on Reallusion's own support-
ticket flow, screenshotted): submit subject/description/attachments,
see your own ticket history with status; super users see every ticket
from every user and can move status through open → in_progress → closed.
Attachments reuse the app's existing direct-to-R2 presign/PUT/record
pattern verbatim (`object_storage.py`, same as site_captures/model3d
files) — authoritative size always read back from R2 via
`head_object_size`, never trusted from the client. Reachable from both
the Sidebar and the Project Selector page (confirmed with Maro up front
— unlike Access Manager, this is for every approved user, not just
super users). No reply/comment thread — status-only, matching what was
actually asked for rather than building the full two-way conversation
Reallusion's own screenshots implied on their staff side.

**A real process mistake, twice**: ran the full backend suite in the
background, then — while it was still running — ran other `pytest`
invocations to check smaller things. This is exactly
[[feedback_pytest_concurrent_runs]]'s own documented failure mode
(deadlocks against the shared `prosotapmo_test` database), and it
happened again here despite already being logged from an earlier
session — the first concurrent run produced 539 spurious errors, looking
exactly like a real regression. Recovered by confirming no `pytest`
process was running (`Win32_Process` `CommandLine` filter, not just
process count) before relaunching alone. Second mistake compounding the
first: while hunting the stale port-8000 process during the *second*
clean run, killed a process by PID/start-time guesswork without checking
its actual command line first — turned out to be the pytest run itself,
killed at 8% progress. **Lesson, stated plainly this time**: never kill
a process by inference (PID proximity, start time) when `pytest` is
running in the background — always confirm via `Win32_Format_Process`
`CommandLine` that the target is not the test run before touching it.

**Verified**: full backend suite, run alone with no concurrent pytest
(826 passed, 61 failed — exact match to the documented pre-existing
upload-endpoint baseline — plus one `test_activities.py` error confirmed
non-reproducible in isolation, a test-ordering artifact unrelated to
anything this session touched), frontend typecheck clean, migrations
applied to local dev DB. Live-browser-verified via real clicks (not just
pytest): Access Manager's new location and current-users roster, ticket
submission, the your-tickets/all-tickets split, and status updates all
confirmed working. **Not** live-verified: attachment upload through an
actual file picker — browser automation's synthetic `DataTransfer`
assignment didn't reliably trigger React's file-input change handling,
a known automation limitation, not a sign of an app bug (the upload
pipeline itself is covered by 3 passing backend tests using the same
proven pattern as site-captures/model3d files). Flagged to Maro as worth
a real click-through when convenient.

---

## 2026-08-28 — Two-way ticket comms, status history, unread badge,
## downloadable audit log — and the real cause of a whole session's worth
## of "why isn't my backend change taking effect"

**Feature, per Maro**: "as super user i can change the status but i need
to be able to provide guidance not just status change... its a two way
comms... the feedback icon needs to show there's a new notification...
i need to be able to keep track of the progress... back and forth...
i can download the log." One new table, `TicketEvent`
(`app/models/feedback_ticket.py`) — a single ordered timeline per ticket
holding both comment replies (`kind="comment"`, body set) and auto-
recorded status transitions (`kind="status_change"`, old/new status set,
authored by whoever changed it), rather than two separate tables — the
same query that renders a ticket's conversation is also exactly what the
super-user CSV export (`GET /feedback-tickets/export`) needs across every
ticket at once. Unread tracking is a single `users.last_viewed_feedback_at`
timestamp, compared against `TicketEvent.created_at`/`FeedbackTicket.created_at`
on demand (`GET /feedback-tickets/unread`) rather than a stored counter —
always correct, no denormalized state to keep in sync. 17 new/updated
backend tests, all passing, including the specific "email already
resolved but this trigger still needs to fire" class of bug this session
already hit once before with `display_name`.

**The real story of today's dev-server pain, finally run to ground**:
across many restart attempts, a backend code change would refuse to take
effect even after what looked like a clean restart — new PID, no error
in the log, `Get-NetTCPConnection` confirming that PID owned port 8000.
Every time, the live server kept answering with stale routes anyway.
Root cause, found only by finally bypassing `--reload` entirely and
capturing a *real* bind error: `uvicorn --reload`'s actual worker process
on this Windows machine is spawned via Python's `multiprocessing.spawn`
as a **separate, orphanable child** of the reloader — killing the
reloader's own PID (the one every restart attempt was targeting) does
**not** kill this child on Windows, so the true listener survives,
invisible to the usual "did I kill the server" checks, sometimes for a
full day across sessions. Full writeup and the actual recovery procedure
in [[feedback_stale_dev_server]] (rewritten today — the old entry's advice,
"just restart the process," was necessary but not sufficient, and never
explained *why* a restart could still fail this way).

**Verified**: full backend suite run alone (no concurrent pytest, learned
the hard way yesterday), frontend typecheck clean, migration applied to
local dev DB. Live-browser-tested via real clicks: posting a comment as
the super user, the comment rendering correctly with author/timestamp,
the "Download log" button returning a real 200 CSV response. **Not**
live-tested this round: the unread badge across two real accounts (the
only ticket in local dev right now is owned by the super user themself,
so a second account can't legitimately see it to test against) — covered
instead by two dedicated passing backend tests
(`test_unread_reflects_activity_since_last_viewed`,
`test_normal_user_sees_unread_when_super_user_replies`) that exercise the
exact cross-user scenario directly.

---

## 2026-08-29 — 4D's Animation Timeline now drives the Gantt/Activity Table,
## plus a smaller fix for the frontend's project-switch load time

**Two unrelated pieces landed this session.**

**First, a perf fix**: switching projects (or reloading Scheduling/Risk/
ICD/Cost/Dashboard/4D — they all share the same schedule-loading hook)
used to *always* wait on a full fetch of every schedule variant before it
would even start loading the active one's data, just to check whether a
previously-picked variant was saved in the browser's own local storage.
That variant-list fetch was the single slowest step in the whole load, and
its answer is "no, use the master" almost every time. Fixed by checking
the saved id first (that part's instant, no network needed) and only
actually waiting on the full list when the saved choice turns out to be
something other than the master — the common case now skips a whole
network round-trip.

**Second, the bigger piece — syncing 4D's Gantt Chart and Activity Table
panels to the Animation Timeline.** Before today, the Animation Timeline's
play/scrub controls only drove the 3D viewport; the docked Gantt Chart
still showed a hardcoded real-world "today" line, and the Activity Table
never reacted at all. Maro asked for both to track the timeline's current
position live — the Gantt's dashed line moving with it, the table
auto-scrolling to whichever activity is actually in progress.

The tricky part was respecting a deliberate existing design choice:
the timeline's current date lives in a plain React *ref*, not state,
specifically so that a play-loop tick (or a scrub drag) doesn't
re-render FourD.tsx's entire 7000-line component tree on every frame.
Wiring two more panels to react to that same fast-changing value without
undoing that protection meant adding a small publish/subscribe layer
next to the ref: FourD.tsx hands out a `subscribe` function, and each of
the Gantt Chart and Activity Table keeps its *own* local reaction to a
tick — so only those two panels do any work per frame, never the parent.

**A real bug, caught only by testing with real project data**: the first
version of "which activity is happening right now" walked the table's
row list and returned the first one whose start/finish bracketed the
current date. That works for a normal activity — but WBS *summary* rows
(the ones that just roll up a whole phase, like the very first "Sample"
row which spans the entire five-year project) also have a start/finish,
and being first in the list, always matched immediately — so the
"current activity" was always the very top summary row, no matter what
date was showing. Fixed by skipping summary rows in that search, the same
exclusion the existing Export Video feature's own "what's happening now"
logic already uses for the identical reason — worth knowing as a general
rule: any "find the current X" search over a hierarchical list needs to
explicitly skip the rollup/parent rows, or it'll always match the
outermost one first.

**A second, unrelated bug Maro spotted mid-testing**: scrolling the 4D
Gantt Chart down made its own date-interval header (the "Q1 2027"-style
labels) disappear entirely, leaving just bare gridlines. Turned out the
header was never actually pinned in place for this particular usage —
it only stayed fixed in the *other* place this same Gantt component is
used (Scheduling's own split-pane view) because that one clips and scrolls
the chart body separately from the header by design. 4D's own usage just
scrolls the whole thing natively, with nothing holding the header at the
top. Fixed with a standard CSS `position: sticky`, matching how the
neighboring Activity Table's own column header already stays pinned the
same way.

**A live-testing gotcha worth remembering**: driving the app's date input
by directly setting its value via injected JavaScript (rather than a real
click/type) looked like it broke the Gantt Chart's own scroll-sync — the
table scrolled but the Gantt pane didn't mirror it. Re-tested by actually
pressing Play instead (a real, in-app interaction) and everything mirrored
correctly. The apparent bug was an artifact of how the injected script's
events reached the page, not a real bug in the app — a reminder that a
script-dispatched DOM event isn't always a trustworthy stand-in for a
real user gesture when testing anything event-driven.

**Verified**: frontend typecheck clean throughout. Live-browser-tested
end to end against the real "Sample" project data — pressed Play and
confirmed, via direct inspection of the live page (not just a screenshot),
that all three numbers moved together in lockstep: the Gantt line's pixel
position, the Activity Table's scroll offset, and the Gantt pane's own
mirrored scroll offset — plus confirmed the highlighted "current" row
was always the correct in-progress leaf activity for whatever date was
showing. Also confirmed the Scheduling module's own (non-4D) Gantt Chart
still shows the real wall-clock "today" line exactly as before, untouched
by any of this.

**A follow-up gap Maro caught after the first pass**: everything above
was true, but only *vertically* — the table auto-scrolled to the right
row, and the Gantt line's pixel math was correct, but nothing ever moved
the Gantt's own *horizontal* scroll position, so during a long Play run
the line (and the bar it pointed at) would silently scroll off the edge
of the visible window while the table kept perfect pace underneath it.
Screenshots made the gap obvious: same moment in time, table showing the
right activity, Gantt still parked on the calendar's very start. Fixed
the same way as the table's own auto-scroll — only nudge the Gantt's
horizontal scroll when the line would actually leave the visible window,
not recentre it every single tick, so it doesn't fight someone manually
panning around during a slow playback. Re-verified live the same way as
before: read the Gantt pane's real `scrollLeft` alongside the line's
pixel position mid-playback and confirmed the line stays inside the
visible window throughout, not just at the two hand-picked moments
checked the first time around.

**A third round, same day**: Maro tried it live and called the result
"too jittery... the gantt chart bars move in and out of focus... same
with the table... i just want a seamless transition." The "only scroll
once it hits the edge" design from the previous round was the actual
cause — sitting still and then hard-jumping every time something crossed
the margin reads as snapping in and out of focus, not panning. Replaced
with two different fixes for two genuinely different situations: the
Gantt's line position already changes continuously (a few pixels every
single frame during Play), so its horizontal scroll now just re-anchors
to it on every tick too — continuous input, continuous output, no
threshold in between. The table's "current activity" is different: it's
a genuinely discrete value that only changes on the rare tick an activity
boundary is actually crossed, so continuous re-anchoring wouldn't even
make sense there — instead that one, real transition now animates via
the browser's own native smooth-scroll instead of teleporting, so the
occasional jump itself reads as a deliberate motion rather than a snap.

**A tooling lesson worth remembering for next time**: tried to verify the
smoothness fix by sampling the Gantt's scroll position in a tight loop
from injected JavaScript (many reads a fraction of a second apart). Every
single reading inside that loop came back completely frozen — looked like
proof the fix had done nothing. Reading the same value through separate,
individual tool calls (each with a real wait in between) showed it moving
exactly as expected. The likely cause: the browser throttles/suspends a
tab's own animation timing while a devtools-style script is actively mid-
execution against it, so a tight sampling loop can end up observing a
paused version of the exact thing it's trying to measure. Lesson: don't
trust a live-animation reading taken from *inside* a sustained injected
script — take single point-in-time reads spaced apart by the automation
tool's own real waits instead, the same category of gotcha as the
injected-date-input false alarm from the previous round.

**A fourth round, next session**: Maro sent a screenshot — the table was
"jittering... trying to scroll down but resisting and staying up, while
the focus line is just moving to the right on the gantt." Root cause
turned out to be a side effect of the vertical scroll-mirror between the
Activity Table and Gantt windows (FourD.tsx's own `handleScheduleScroll`/
`handleGanttScroll`): the Gantt pane's scroll container is *also* the
`horizontalScrollContainerRef` the previous round's playhead-follow effect
ticks every rAF frame, and a scrollLeft-only change still fires that
container's `onScroll` with an (unchanged) `scrollTop` — which the mirror
was still forwarding onto the Activity Table pane as a fresh assignment.
Directly assigning `scrollTop`, even to its own current value, cancels any
in-flight `scrollTo({behavior:'smooth'})` — so the table's smooth
auto-scroll-to-current-row got reset on every single animation frame and
could never actually travel, while the Gantt's horizontal follow (a
different axis, untouched) kept moving the line normally. Separately, the
mirror's own `syncingScrollRef` boolean guard was set true then false
*synchronously* around the scrollTop assignment, but the resulting
`scroll` event on the other pane fires asynchronously — so the guard was
already false again by the time it needed to suppress the echo, a second,
independent way the same feedback loop could happen. Fixed both by
replacing the boolean flag with per-pane last-known-scrollTop tracking: a
same-value scroll event (the horizontal-only case) is now a no-op, and an
echoed value is recognized and dropped by comparison regardless of when
the async event actually arrives.

That fix alone wasn't enough — Maro reported the table still "going up
and down trying to follow different activities in the same time periods."
`findCurrentOrNextActivityIndex` (which picks which row counts as
"current" for a given date) picked the first *matching* row in WBS/outline
array order among however many activities happened to be active at that
exact moment — and parallel WBS branches routinely overlap the same date
range, so which branch's row was first-in-array-order among the
currently-active set kept changing as each branch's own activities
started/finished at slightly different times, producing exactly the
reported up/down hopping between unrelated parts of the tree. First
attempt: prioritize `is_critical || sub_is_critical` activities over
non-critical ones when several are active at once, on the theory that the
critical path is a single throughline. Still wrong — confirmed live with
two more screenshots at different dates, one showing the table had
followed the correct steel/slab critical-path row, the next (just over a
week later in the timeline) showing it had jumped backwards to an already-
finished elevator-pit foundation task months earlier, tracking nothing
relevant to the date being played. Two real bugs in that first attempt:
(1) `sub_is_critical` is a *different*, per-sub-project float calculation
(`backend/app/services/scheduling_cpm.py`'s own "Second, additional float
calculation per PM-tagged sub-project branch" pass, explicitly documented
as never touching the master pass's own `is_critical`) — a small tagged
branch like an elevator pit can be internally zero-float on its own
terms while finished and irrelevant months before the date actually being
played, which is exactly what pulled the followed row off to it; (2) even
restricted to true `is_critical`, "first in array order" was still the
tie-break among however many critical activities happened to be
concurrently active — and real schedules commonly do have more than one
zero-float activity active at once (parallel critical chains, e.g. offsite
fabrication running alongside onsite install), so the exact same array-
order flaw was still there, just triggering less often. Final fix: tie-
break by which active activity *started most recently* (largest start ≤
date) instead of array position — a comparison that depends only on the
schedule's own dates, not on WBS/array ordering, so it can't drift for
this reason regardless of how many chains are concurrently critical. Applied
the same date-based reasoning to the upcoming/last-done fallback paths
(used when nothing brackets the given date at all), which had the
identical "first/last in array order" flaw standing in for "chronologically
next/previous" — true only by coincidence, and wrong whenever the WBS
tree's own branch ordering diverges from the schedule's actual date order,
which is most of the time. Confirmed working live after this round.

---

## 2026-08-30 — Two smaller, unrelated fixes: print views in dark mode, and an autosaving activity panel

**Print views were nearly unreadable in dark mode.** Maro sent a
screenshot of the Bill of Quantities print preview — almost every row was
faint gray on white, barely legible. Root cause: `html.dark body { color:
#E6EDF7 }` (a fix from the 2026-08-03 dark-mode pass, for text that had no
explicit color class of its own) cascades by inheritance into every
`*PrintView.tsx` component too — and those always render a fixed white
"printed page" regardless of the app's own theme, with none of them
setting their own base text color (they'd always relied on the plain
browser default). So a bare, unstyled `<td>` in a print view inherited the
near-white dark-mode color and went nearly invisible against the white
page, while cells with their own explicit `text-gray-...` class survived
(a direct rule always beats an inherited one). Fixed by giving
`.print-only` its own dark-mode override, restoring the same near-black
default it already renders correctly with in light mode — scoped broadly
enough (`.print-only`, not just the BOQ one) that it fixed every print
view in the app in one pass, not just the one that got reported.

**The activity bottom panel dropped its Cancel/Save buttons for
autosave** ("remove the cancel/save in activity bottom panel. changes are
automatic"). Rather than inventing a new save cadence, mirrored the real
Activities grid's own existing `commitEdit` convention: a typed field
saves on blur, a select/dropdown saves immediately on change. Scoped to
the embedded (bottom-panel, always-editing-an-existing-activity) case
only — the standalone "+ Add Activity" dialog path still needs an
explicit Create/Cancel, since there's nothing to autosave against while
composing a brand-new record (though in practice, "+ Add Activity" today
creates the record immediately and opens it in the same autosaving
embedded panel, so that dialog path turned out to be dead code already).

**Live-verified the autosave, and found a real bug in my own testing
along the way, not the app.** Confirmed via the network tab that editing
% Complete (a blur-saving field) and Constraint Type (a change-saving
select) both actually PATCHed the backend and survived a page reload —
but the very first attempt at editing % Complete via clicking raw pixel
coordinates silently did nothing (the click missed the actual input), and
a follow-up Tab press then landed focus on the *first* focusable field in
the form instead, which could easily have been misread as "autosave
doesn't work" if the network tab hadn't been checked. Switched to
clicking elements by their accessibility-tree ref instead of guessed
coordinates, which fixed it immediately. Separately, testing the
"+ Add Activity" flow by typing "New Activity" into what turned out to
still be a *button's* focus (not the search box the click was aimed at)
triggered two extra accidental activity creations — a space character in
that string activates a focused button exactly like a real click, so
typing it into the wrong target fired the button twice more. Caught via
the activity count going from 108 to 111, found and deleted the three
stray rows through the app's own (non-native, safe-to-automate) delete
confirmation, and confirmed the count was back to 108 afterward.

---

## 2026-08-31 — Two 4D rendering bugs, both traced through comments the codebase had already left for itself

Maro sent screenshots of two separate problems: hitting Capture left a
smaller, differently-lit ghost duplicate of the model stuck in the corner
of the live viewport, and loading a second IFC model (a site-context
import) made the first model's shadows and ambient occlusion basically
vanish, even though both checkboxes still showed enabled. Neither was
guessed at from scratch — Viewport3D.tsx's own extensive prior comments
around the AO/shadow code already contained the answer to both, just
never connected to these specific triggers.

**The Capture ghost was a already-diagnosed race, just never re-checked
after AO came back.** A 2026-07-19 comment on `dprMultiplier` describes an
almost identical earlier bug: resizing the renderer's pixel ratio while
the AO EffectComposer is active races that composer's own depth-stencil
render target resize, corrupting the shared buffer for a few frames
(`GL_INVALID_OPERATION: glBlitFramebuffer`, checked directly in the
browser console at the time). The fix back then was to stop varying dpr
for the idle/orbit-boost case — but its own comment explicitly says it
left Capture/Export Video's dpr resize alone, since that was "a deliberate
user action." That was fine at the time because AO didn't exist yet (it
had just been ripped out, 2026-07-25, over an unrelated mount/unmount
corruption bug). AO came back 2026-08-22 with a real fix for *that* bug —
but nobody revisited whether the original dpr-race fix needed to cover
Capture too, since AO simply hadn't existed to race against in the
meantime. So the exact same race quietly came back the moment AO was
reinstated, just on a different trigger (Capture, not orbit) than the one
it was originally diagnosed against. Fixed the same way the orbit case
was: force AO's `enabled` prop off for the duration of a capture/export
(same override pattern the file already uses for hiding path helpers and
forcing the HDR background), so the composer never resizes while it's
actively driving the canvas. Real trade-off, stated in the code: a
capture/export made while AO is on won't itself show AO shading anymore —
better than a corrupted frame, but not free.

**Shadows/AO "disappearing" after a second model loads was a scale
mismatch, not a broken toggle.** `computeModelBounds` has no concept of
"primary" vs "context" model — it just expands one bounding box over
every currently-imported object. The shadow camera's frustum *extent*
and N8AO's own sampling radius were both tuned once, by hand, against a
single ~10-unit building (`aoRadius={1}`, `distanceFalloff={1}` — a 1:10
ratio to `modelRadius`'s own floor). Add a second, much larger model and
`modelRadius` balloons for the whole combined scene, at which point both
effects are still technically running, just at a scale where they're
imperceptible: N8AO's sampling radius is now a vanishing fraction of the
scene, and the shadow map's fixed pixel budget (2048/4096px) is spread
over a vastly larger world-space area, pushing a small building's own
shadow below one texel. Fixed the AO half by making `aoRadius`/
`distanceFalloff` scale with `modelRadius` (the same ratio, just
proportional instead of fixed) — a complete fix. Partially mitigated the
shadow half by doubling the high-quality shadow-map ceiling to 8192px
(guarded against the GPU's real `maxTextureSize`, same pattern the file
already uses for capture supersampling) — genuinely better, but not a
full fix: a single fixed-resolution shadow map has an inherent
texel-density ceiling once two models differ enough in scale, and said so
directly in the code rather than presenting the resolution bump as a
complete answer.

**Type-checked, not yet browser-verified.** Both fixes pass
`tsc --noEmit` clean, but neither has been exercised live — the Capture
fix needs an actual capture click to confirm the ghost is gone, and the
shadow fix needs the real two-model scene from the screenshots.

## 2026-09-01 — Speeding up bulk selection actions, and making the 4D module's "Linked Activities" widget actually useful

**Part 1: "Selecting the whole model and filtering took too long. Adding
selected elements to a collection did too."** The slow part wasn't
selecting or filtering itself — both of those were already fast. The real
problem was what happened *after*: adding thousands of selected elements
to a Collection, or linking them to a schedule activity, sent one network
request per element, one at a time, waiting for each to finish before
starting the next. For a few thousand elements that's a few thousand
round trips to the server. Fixed by adding two new "bulk" endpoints that
accept the whole list in a single request and insert everything in one
database operation — 2000 elements went from what would have been minutes
down to under a tenth of a second, confirmed against the real database.

Along the way, the Filter dialog turned out to have its own separate slow
step — scanning every element's properties, which could take 16+ seconds
on a big building model. That scan was already about as fast as it could
be (an earlier session had already tested the alternatives), it just
never remembered its own answer — opening the dialog a second time redid
the whole scan from scratch even though nothing had changed. Fixed by
caching the result per loaded model. That fix then exposed a second,
older bug: the dialog was quietly being told "the selection changed" on
almost every frame (not just when it actually changed), which used to be
invisible because the 16-second scan almost never finished before being
cancelled and restarted. Once the scan became instant, that restart
started completing every time instead, which looked like the dialog
"glitching" — resetting itself dozens of times a second. Fixed by making
sure that "did the selection change" check only fires when it actually
did.

**Part 2: making "Linked Activities" (the little widget that shows which
schedule activities the currently-isolated 3D elements belong to) do more
than just list names.** Two things were missing: clicking an activity in
that list didn't do anything visible in the Activity Table or Gantt Chart
windows — it selected the activity internally, but if that row was
scrolled off-screen or hidden under a collapsed group, you'd never see it
happen. And using "Isolate" in the 3D view (via this widget's own
direction — isolating elements down to just the ones linked to an
activity) had no equivalent effect on the schedule windows themselves;
the Activity Table still showed all 105 activities regardless.

Both are fixed now. Selecting an activity anywhere (including from this
widget) scrolls the Activity Table to that row — auto-opening any
collapsed group above it so the row actually exists to scroll to — and
pans the Gantt Chart's timeline sideways to center on that activity's own
bar. And isolating a set of 3D elements now narrows the Activity Table
and Gantt Chart down to just the activities linked to what's isolated
(keeping their parent groups visible for context), the same way isolating
narrows the 3D view itself.

The Gantt Chart's horizontal centering fix took three attempts to get
right, and it's a good example of two well-intentioned automatic
behaviors quietly fighting each other. The Gantt Chart already had logic
to keep the Animation Timeline's current-date marker in view by
auto-scrolling sideways as the timeline plays. The new "center on the
selected activity" logic used that exact same scroll position. Whichever
one wrote to the scroll position *last* would win — and because the
Animation Timeline's current-date marker updates continuously in the
background (even while paused, whenever that window is open), it kept
winning on some later render, undoing the activity-centering a moment
after it happened. The real fix wasn't a smarter "don't overwrite each
other" check — it was recognizing these two behaviors shouldn't run at
the same time at all: while a specific activity is focused, the
timeline-following behavior now steps aside completely, and resumes
automatically the moment nothing's focused anymore.

## 2026-09-01 — Section Box: a long chase through seven real bugs stacked on top of each other

Maro asked to test the Section Box feature (a Blender-style clipping box
that cuts through a 3D model so you can see inside it) and it turned out
to be broken in several different ways at once. This ended up being one
of the longest single-feature debugging threads of the project, mostly
because the bugs were layered: fixing one revealed the next one underneath
it, and getting the diagnosis wrong twice in a row along the way was a
useful lesson in its own right.

**What was actually broken, in the order it was found and fixed:**

1. **Creating a box was slow and broke the model's appearance.** Creating
   a section box after selecting a lot of the model (e.g. via Select All)
   was converting *every* element in the whole model into its own
   individually-drawn piece, not just the selected ones — expensive for no
   reason, since only the selected elements' positions were actually
   needed. Fixed to only convert what's actually selected.

2. Doing that conversion also skipped a step that's supposed to re-apply
   the current render mode, shadows, and ambient occlusion to newly
   individual elements — so right after creating a box, the model would
   flatten out to a plain, shadowless, textureless grey. Fixed by
   correctly wiring up that re-apply step.

3. **The box didn't actually cut anything, no matter how far you dragged a
   face in.** This took two wrong guesses on my part first (asking Maro to
   confirm he'd actually resized the box, when he'd already told me twice
   he had — a mistake worth remembering: when someone describes exactly
   what they did, believe them and go look at the code, don't ask them to
   redo it). The real cause, once actually found, was two separate,
   unrelated pieces of code — the section box's own cutting logic, and a
   completely different feature that reveals building elements bit-by-bit
   as a construction activity plays out — both quietly overwriting the
   exact same piece of state on every single screen refresh, with zero
   awareness of each other. Whichever one happened to run last always won,
   forever, silently erasing the other's work. And even after fixing that
   race, the cut *still* didn't show, because of a second, separate
   problem: the app's default 3D display style secretly swaps in a
   stand-in copy of each element's material for rendering, and the section
   box's cut was being applied to the *original* material, not the
   stand-in actually on screen — like writing an instruction on the
   original document after everyone's already switched to reading from a
   photocopy.

4. Once the cut was finally visible, three smaller problems showed up
   right away: the cut didn't appear until you toggled an unrelated
   setting like Shadows off and on (a model with no active construction
   animation never got the same continuous "keep the display copy in
   sync" treatment that animated models get for free); the shadows of
   already-cut-away material were still showing on the ground (a
   completely separate, one-line switch on materials controls whether
   *shadows* respect a cut, independent of whether the visible geometry
   respects it); and hiding the box's wireframe editing handles left the
   solid "cut face" overlay still on screen, because that overlay was
   only ever tied to whether the cut itself was on, not whether the user
   had asked to hide the box's controls.

5. **Switching between the box's Resize and Rotate tools broke resizing.**
   After rotating the box and switching back to resize, dragging one
   corner handle would visibly distort the *entire* box, not just move
   that one face. The box's rotation is defined as "spin around the box's
   own centre point" — but the centre point was being recalculated live
   from whatever the box's current size happened to be at that instant,
   including mid-drag. The moment the box has any rotation at all, that
   makes the centre itself wobble as you drag, which drags every other
   face along with it even though only one face's position was actually
   supposed to change. Fixed by locking the rotation's centre point to the
   box's last confirmed size for the duration of a drag, so only the face
   actually being dragged moves.

6. **The whole feature felt laggy while a box was active.** Some of the
   fixes above added a small amount of extra work that now had to run on
   every single screen refresh, for every visible element, even when
   absolutely nothing about the box had changed since the last refresh.
   Added a quick "did anything actually change" check that skips all of
   that work on the (very common) frames where nothing did, while still
   updating immediately the moment the box, or the model it's attached to,
   actually moves.

**Why this took so long.** Nearly every fix in this list revealed the
*next* bug rather than solving the whole thing outright — a genuinely
unusual amount of live back-and-forth for one feature. The most useful
takeaway to carry forward: two unrelated pieces of code that both
casually reassign the same shared piece of state every frame, each
written independently and each individually reasonable in isolation, is a
real and recurring failure pattern in this codebase's 3D rendering layer
— worth specifically checking for whenever a "the effect just doesn't
show up" bug involves anything that updates continuously (shadows,
animation, live-dragged transforms).

## 2026-08-31/09-01 — Introducing Poe, an AI assistant built into the app

A new feature: a floating, draggable chat panel (launch button in the
bottom corner of every screen) backed by Claude, named "Poe" — short for
"Planning Operations Expert," after the AI character in Altered Carbon.
Ask it about the project (schedule dates, milestones, critical path,
resources, cost/EVM, risks, issues) and it answers using the project's
own real data, not a guess — it has a set of "read" tools that pull live
numbers the same way the dashboard does. It can also read attached
images, PDFs, and spreadsheets you drop into the chat.

Poe can also draft changes — new risks, new schedule activities, links
between records — but never saves anything on its own. Every draft shows
up as a review card you have to explicitly approve; only then does it
call the exact same save endpoint the regular UI buttons use. This was a
deliberate choice: Poe's own introduction message promises it never
writes directly, and every proposal tool built since sticks to that rule.

One real bug from this build: Poe kept reporting "0 milestones" on
schedules that clearly had milestones (M-0001, etc.) — the underlying
database check was looking for a value that has never actually existed
in this app's real data (milestones are stored as "start_milestone" or
"finish_milestone," not a plain "milestone"). Caught by comparing Poe's
answer against the real Scheduling screen, not by code review — a
reminder that these are exactly the kind of wrong-but-confident answers
worth double-checking rather than trusting outright.

## 2026-09-01 — Poe learns to reassign schedule links, tie 3D elements to activities, and run clash tests

Three more things Poe couldn't do yet, all real gaps rather than a
prompting problem: reassign a predecessor/successor relationship in the
schedule, link a selected 3D element to an activity, and run a clash test
between two groups of elements. All three needed the same missing piece
first — a way for Poe to know exactly which 3D elements you currently
have selected in the viewport, since those are identified internally by
an opaque IFC ID or filename, never something you'd type by name. Built
that as a new tool Poe can call, then built the three follow-on actions
on top of it, each still going through the same "draft it, you approve
it, then it uses the real save endpoint" pattern as everything else.

The clash-test one needed a genuinely new trick: actually running a
clash test needs the live 3D model loaded in your browser, which the
assistant's normal "ask the server, get an answer" loop can't reach. So
approving that particular kind of proposal calls a function directly
inside the 4D module itself, skipping the usual round trip to the AI
service entirely — the only proposal type in the whole assistant that
works this way.

## 2026-09-01 — Making the Baseline Comparison view actually match what the live 3D view looks like

The Baseline Comparison screen shows two side-by-side 3D views (before
and after a baseline) so you can visually compare progress. Several
display settings that the main 4D viewport already respects — render
mode, edges, sky, grid, which elements are isolated, shadows, ambient
occlusion — weren't being applied to these comparison panes at all, or
were applied inconsistently, so the comparison views could look flatter
or differently lit than the real model. Fixed across several passes so
both panes now render with the same settings as the live viewport. Also
gave each pane its own title (instead of one shared title for both), and
separated the project's narrative text from the Gantt/Table panels so
editing one no longer moves the other around.

## 2026-09-01/09-02 — AI Enhance for exported stills, and a second "concept render" mode

Added an optional "AI Enhance" checkbox to the render/capture settings
for exported still images. Turned on, an exported image gets run through
Real-ESRGAN (via a service called fal.ai) right after capture — a
sharpening/upscaling model that can only refine detail that's genuinely
already there, never invent anything, which matters for an engineering
tool where a fabricated-looking detail could get mistaken for real model
data. One real bug: the raw capture has a transparent background behind
the model, which is invisible normally, but the upscaling service
flattens transparency to black before processing it — so enhanced images
came back with a solid black background. Fixed by filling that
transparency with white ourselves before sending it.

Then a live side-by-side test showed the honest limit of that approach:
on a flat, CAD-style building shell with no real surface texture, and on
a Google 3D Tiles closeup where the underlying geometry itself is
low-detail, Real-ESRGAN had barely anything to sharpen — there's no
hidden texture to recover. Testing the same two images through a
general-purpose AI image generator (Gemini) instead gave a dramatically
better-looking, photorealistic result — but by inventing things: added
trees, weathered brick, cars, specific sky conditions, none of it real
model data. Rather than switch to that and lose accuracy, it was added as
a second, separate, opt-in mode ("Concept Render") alongside the original
faithful one, with a hard rule baked into the request sent to the AI:
never add, remove, or move anything not already in the picture, edit like
a photo retoucher would, not by inventing content — an optional extra
instruction from you can add to that rule, never replace it. Every
concept-render image also gets a mandatory "AI-GENERATED CONCEPT — NOT
MODEL DATA" banner burned into the image itself, not just shown on
screen, so it can never be silently reused as if it were a real capture.
Both modes are live and can also be chained (concept render's output
automatically run through the faithful upscaler afterward, since the AI
generator's own images are usually a smaller size than what you'd want to
export).

## 2026-09-02 — Two Site Context (Google 3D Tiles) improvements

Two related fixes to how the app displays Google's real-world 3D map
tiles ("Site Context"):

First, added sliders in the 3D View Properties panel that control how
aggressively the tile viewer fetches and keeps finer detail as you zoom
in, and how much tile data it's allowed to hold in memory before throwing
older tiles away. These are real, previously-hidden settings inside the
tile-rendering library, not new capability — worth knowing they can only
make the app *more willing* to show detail Google has actually published
for that spot. If Google's own map data for a location is simply
low-detail (a common case for trees and small objects), no setting here
can conjure detail that was never captured.

Second, a new "Tile Cutout" feature: pick one of your existing Zones (the
same polygon tool already used elsewhere in the app) and the Site Context
tiles get invisibly clipped away inside that zone's footprint, so your
own IFC or 3D model can sit visibly in the gap instead of being hidden
behind (or fighting with) Google's real-world tile geometry — useful for
showing a planned building in its actual real-world surroundings. This
first version only supports one cutout at a time, and the zone's shape
has to be convex (no inward-caving corners) — a concave shape gets a
warning rather than a silently wrong-looking cut. If that turns out to be
too limiting, the agreed next step is a more complex version that can
handle any shape.

## 2026-09-02 — Renaming the app's modules to describe what they actually do now

Several of the app's main navigation sections had names that no longer
matched what they'd grown into, so they were renamed: "Controls
Dashboard" became "Reporting & Controls," "Scheduling" became "Scheduling
& Resourcing," "Cost Plan" became "Cost & Quantity Takeoff," "Risk
Register" became "Risk Register & Analysis," "ICD Tracker" became
"Issues, Changes & Decisions," and — after some back-and-forth about it
undervaluing everything that module has grown into (point clouds, Google
3D Tiles, 5D sequencing, not just "3D plus a schedule") — "4D" became
"BIM, Simulations & Reality Capture." Updated in the sidebar navigation,
each module's own page heading, and the descriptive text on the home
page. Also removed a repetitive "for {project name}" line that was
showing under three page headings (Cost, ICD, Risk) now that the project
name is already shown elsewhere on screen.

## 2026-09-02 — Poe gets a Resources tool, and an honest list of what it still can't do

Asked whether Poe could also work with Resources (labour, equipment,
material, and subcontractor assignments on activities), and whether it
could build a custom dashboard layout from a plain-English request.
Building the Resources part turned up a real, smaller gap along the way:
when asked to build something around a specific named resource
("Concrete Finishing Crew"), Poe couldn't confirm which type of resource
that actually was, since the quick project summary it reads only lists
the top handful by name. Fixed by giving its record-lookup tool the
ability to also return a resource's type when searching by name, and
adding a new proposal tool so Poe can now draft resource assignments the
same "you approve, then it saves for real" way everything else works.

Separately, since this same day's module renaming (above) hadn't been
reflected in what Poe itself knows about the app, its own internal
knowledge and the tooltips shown to users were refreshed — and instead of
letting it silently guess, an explicit note was added to its own
instructions listing exactly what it can and can't create yet: Risk and
Scheduling both have full create support, but Cost and ICD (Issues,
Changes & Decisions) are currently read-only for Poe, so it now says so
plainly rather than pretending to route the request through a different
tool that doesn't actually do what was asked.

## 2026-09-02 — Letting Poe build custom dashboards, and getting the filtering right after three real corrections

The Controls Dashboard already has 45+ pre-built visual "widgets" (charts,
tables, KPI tiles). The ask was for Poe to build custom dashboard layouts
on request — but a brand-new widget type genuinely can't be created from
a plain-English prompt without generating and running new code live,
which this app deliberately never does anywhere for safety reasons. The
workable version instead: Poe assembles a NEW layout out of the EXISTING
widgets, optionally filtered, and you apply it yourself from the layout
picker once you like it (it's never applied automatically).

Getting that filtering right took three real rounds, each triggered by a
genuine gap found in live testing rather than something guessed up front:

Round one let each widget filter on a small, hand-picked list of fields
(e.g. "risk type" for the risk table). That broke immediately on a real
request for one specific NAMED resource — hand-picking which fields are
filterable can never anticipate every reasonable request. Round two made
filtering fully generic (any real field on the underlying record,
equals-match only) — better, but still couldn't express "more than,"
"less than," or a whole branch of the schedule's WBS breakdown at once.
Round three rebuilt it a third time on top of the exact same filter
language the Scheduling module's own Filters/Highlights already use (a
field, a comparison like equals/greater-than/contains, and a value) —
reusing something already proven, rather than a third weaker
reinvention. That same round also connected dashboard filtering to this
project's own custom "User Defined Fields" (like a "Discipline" field),
the same real data the Radial Chart widget already uses for its own
scoping — so a request like "activities where Discipline is HVAC" now
genuinely works, using real project data rather than an invented field.

## 2026-09-02 — Fixing "Select Linked" + reduced opacity in the 4D module

Reported bug: select an element (e.g. a window), use "Select Linked" to
also select every other element sharing its material, lower the opacity
slider — only the originally-clicked element actually became transparent,
even though "Apply to Linked" wasn't greyed out and the whole set was
genuinely selected. The cause: for performance, most repeated elements in
a big model are drawn as one shared, batched chunk rather than as
individually-editable pieces — a specific element only becomes
individually editable the moment something actually needs to change just
that one. Select Linked was correctly finding every matching element, but
never doing that "make this one individually editable" step for the ones
that were still part of the shared batch, so the opacity change silently
had nothing of its own to apply to. Fixed by doing that conversion for
every linked match at the moment you click Select Linked, rather than
continuously during the slider drag (which had caused a real slowdown the
last time this exact conversion was tried mid-drag, in an earlier
session).

## 2026-09-02 — Letting you edit a dashboard widget's own filter directly, plus two bugs found by testing it live

A real, reported gap: a Poe-generated dashboard had two widgets both
filtered on "Discipline = MEP," but the actual project data used "HVAC,"
so both came up empty — and there was no way to fix that except deleting
the whole widget and asking Poe to try again, since nothing in the
dashboard grid could show or edit a widget's own filter once it existed.
Added a "Filter" button to every widget that supports one, opening a
small panel to add, edit, or remove filter conditions and choose whether
all of them or just any one of them needs to match — all changes stay
local to your current view until you explicitly save the layout, same as
moving or resizing a widget.

Two real bugs turned up immediately once this was actually clicked on:

First, clicking into the filter panel's own text boxes didn't work at
all — it just felt like you were dragging the whole widget around
instead. The cause: the panel is drawn inside the same draggable header
bar as the widget's title, and that bar's own "start dragging" logic runs
on every click anywhere inside it, including inside the filter panel,
and was silently blocking the browser's normal "click a text box to type
in it" behaviour before it could ever happen. Fixed by telling the filter
panel to keep its own clicks to itself.

Second, per direct feedback, the "which field to filter on" box was a
plain text field — easy to mistype (exactly how "MEP" vs "HVAC" happened
in the first place). Replaced it with a proper dropdown listing the real
fields available for each widget's kind of data, including this
project's own custom fields (like "Discipline") — and those custom-field
options are read live from the actual current data, not a fixed list, so
whatever shows up in the dropdown is guaranteed to be something real
right now. Picking a field also narrows down the list of comparison
options shown next to it (no "greater than" offered for a text field, for
example).

Separately, using the dashboard's WBS scope picker (top right of the
Overview screen — narrows every widget down to one part of the schedule)
turned out to wipe out any unsaved filter edits and made the whole
dashboard flash and rebuild itself. The real cause: picking a WBS scope
re-fetches the dashboard's data, and the screen was set up to hide the
entire dashboard behind a "Loading…" message every single time that
happens, not just on the very first visit — which fully tears down and
rebuilds the dashboard grid, discarding anything changed that wasn't
explicitly saved yet. Fixed so only the very first load shows that full
loading screen; a WBS pick now just dims the dashboard briefly with a
small "Refreshing…" label while it stays fully intact underneath.

## 2026-09-05/06 — Getting Schedule % Complete, PV, and EAC to match P6 exactly, to the decimal

Reported bug: an imported P6 schedule's Earned Value figures didn't match
the same project's own numbers inside P6 itself — "Third Floor Masonry
Structure" showed 66.7% Schedule % Complete in Prosota vs 75% in P6, which
threw off Planned Value and everything downstream of it. Two earlier
attempts at a fix (one based on Actual/At-Completion duration, one based
on P6's RemainingEarlyStartDate) each happened to match a single example
activity and were then proven wrong the moment they were checked against
several real activities at once from a genuine P6-exported report — a
trap worth naming: never trust a formula that's only been checked against
one example. Both were fully removed rather than left behind as unused
code.

The real mechanism, found by working the maths backwards from a real P6
screenshot: Schedule % Complete is how far the data date sits between an
activity's own BASELINE Start and Finish dates (not its live/current
dates — a live-dates version had been in place since an earlier, since-
reversed correction) — exactly PMBOK's own definition of Planned Value as
"the value of work planned," a baseline concept by nature. Prosota already
imported and stored these baseline dates correctly from P6's own embedded
baseline section; the fix was to actually use them for this calculation.
That alone closed a real project's total Planned Value gap from about
£4,745 to about £106 (97.8%) against P6's own reported total.

The remaining £106 turned out to be a subtler issue: the formula counted
whole working DAYS between the baseline dates and the data date, which is
exact when an activity's baseline times land on a clean day boundary
(like 08:00 or 17:00) but introduces up to a full percentage point of
error when they don't — one real activity's baseline ran from 09:36 to
11:12, times P6 itself clearly doesn't round off. Switched the formula to
count actual working HOURS instead of whole days (Prosota already had a
calendar-aware hour-counting helper built for a different feature, reused
here rather than writing a second one). Checked against four real P6
activities at once, including that same 09:36/11:12 one, every single
figure now matches P6's own report exactly, and the same real project's
total Planned Value now matches P6's own total to the penny (£461,639.09
both sides) — enough to write a standing rule: Schedule % Complete must
match P6 to the decimal, not just "close," full stop.

While rechecking every EVM figure line-by-line against that same real P6
report (not just Planned Value), a second, smaller bug turned up in
Estimate At Completion: it was computed as Budget ÷ (a Cost Performance
Index already rounded to 4 decimal places for display), which compounds a
tiny rounding error into a real few-pence-to-nearly-£1 difference on
activities whose CPI doesn't divide evenly. Fixed by computing it directly
from Budget × Actual ÷ Earned Value instead (mathematically the exact
same formula, just without rounding the middle step) — now matches P6's
own EAC/ETC columns exactly too. The dashboard's own "EAC Forecast
Comparison" widget (which deliberately shows three different named ways
of forecasting EAC side by side, matching three of the four techniques in
P6's own Admin Preferences screen) had the identical rounding bug in its
"both cost and schedule are off" composite formula, fixed the same way.

That same P6 Preferences screen was a useful nudge to notice a real gap:
its fourth technique, "remaining cost for the activity," isn't one of
Prosota's three ratio-based formulas at all — it's a genuine bottom-up
re-estimate, sourced from each activity's own real P6 "Remaining
Duration" figure rather than derived from performance ratios. Added it as
a fourth comparison figure: each schedule-linked cost line's own share of
budget still remaining is estimated from how much working time it has
left (imported straight from P6), and anything without that real figure
(a manually-entered cost line, say) falls back to the simpler "remaining
at plan rate" estimate rather than showing nothing at all.

A fresh look at the same real project's own Budget At Completion (not
just its Earned Value figures) turned up one more genuine penny-level
gap — a WBS branch reading £614,678.48 in Prosota against P6's own
£614,678.54. Traced to activities with several different trades/resources
assigned at once (one had 11): summing each resource's own cost after
rounding it to the penny, instead of summing the exact figures and
rounding only the final total, is a classic accounting mistake — eleven
tiny roundings in the same direction add up to a real, if small, drift.
Fixed by rounding once, at the total.

A second, subtler gap survived even that fix, on two activities out of
132: Prosota derives each resource's "how much of this activity's
duration it works" as a percentage, stored to 6 decimal places, then
multiplies that percentage back out by the activity's duration to get a
cost — and multiplying a rounded percentage back out doesn't always
perfectly undo the division that produced it, however many decimal
places you keep. The properly durable fix, rather than just adding more
decimal places: for anything imported from a real P6 file, store the
file's own exact "planned hours" for that resource directly, and cost it
from that real number straight away, skipping the percentage step
(and its inherent precision loss) entirely. Editing that resource's own
percentage by hand afterwards reverts it to behaving like any other
Prosota-authored assignment, so a deliberate edit is never silently
overridden by the original import.

Separately, Maro asked whether a wall of 73 identical "duplicate resource
assignment skipped" warnings was really necessary to show after an
import — it wasn't. Messy real P6 exports can repeat the exact same
generic warning dozens of times over; the import summary now collapses
repeats into one line with a "(x73)" count instead of listing each one.

## 2026-09-06 — A first pass at frontend loading speed

Quick, well-established fix rather than a broad rewrite: the React
ecosystem itself (React, the router, the data-fetching library, sign-in)
was bundled into the very same chunk as the app's own code, so returning
visitors' browsers had to re-download all of it on every single deploy,
even ones that only changed a button's colour. Split it into its own
"vendor" chunk, which only changes when those specific libraries
themselves get upgraded — the app's own code chunk (the part that
changes on every deploy) shrank from about 250KB to about 97KB
compressed as a side effect of separating them. The already-lazy heavy
stuff (the 3D viewer, Excel export, chart library) was left exactly as
is — those only load when someone actually opens the screen that needs
them, and folding them into a shared chunk would make everyone download
them unconditionally instead, which would be a step backwards.

## 2026-09-06 — P6 baseline re-import crash, and Power BI-style dashboard filtering

A real regression turned up the moment the newly-added baseline export
got its first real-world test: re-importing an exported project back
into P6, with its baseline included, failed outright with a P6-side
"Object reference not set to an instance of an object" error — the
generic .NET crash for "code tried to use something that turned out to
be empty." The exported file looked fine at a glance (a well-formed
`<BaselineProject>` block with all 132 activities, correct dates), which
made it a genuine debugging puzzle rather than an obvious typo.

The actual cause: P6's own XML format links every single record to every
other record by a plain numeric ID (called an ObjectId) — never by the
human-readable code a person actually sees, like "EC2430." Every other
part of this export already followed that rule, but the newly-added
baseline block only wrote each activity's readable code, not its
ObjectId. When P6 tried to match a baseline activity back to its real,
live counterpart to attach the baseline data to it, that lookup came back
empty, and P6's own code then tried to use that empty result — crashing.
The fix was to also write each baseline activity's ObjectId, reusing the
exact same number already assigned to that activity elsewhere in the
same file, so the two sides genuinely point at each other. A lesson
worth keeping: when a format is ID-based throughout, a human-readable
name is never a safe substitute for the real ID, even where using the
name looks like it should work.

Separately, built out Maro's ask for the dashboards to behave "like
Power BI" — click something in one widget (an activity row, a chart bar,
a risk) and every other widget on the page narrows down to what's
actually connected to it, click it again to go back to showing
everything. The honest version of "connected to it" already existed in
the app: a general-purpose linking table (RecordLink) that other features
already used to draw real cause-and-effect arrows between activities,
risks, costs, and issues/changes/decisions — so clicking a widget now
asks the backend "what's really linked to this," and only shows genuine
links (a real cost line tied to that activity, a real causal arrow to a
risk), rather than guessing or matching on loose text. Anything with no
real link simply doesn't show while the filter's active, which is honest
about what "connected" means rather than pretending everything's related
to everything.

## 2026-09-07 — The P6 baseline fix needed a second, bigger attempt

The first fix to the baseline-import crash (logged above) turned out not
to be enough — a real re-import into P6 threw the exact same error again,
byte-for-byte the same crash message. That's a useful lesson on its own:
when a fix is based on an educated guess rather than a confirmed cause,
"it made sense" isn't the same as "it worked," and the only real proof is
the actual re-import succeeding.

Digging further with an actual real P6-exported baseline file as a
reference (rather than reasoning from first principles a second time)
turned up two concrete gaps. First, a P6 baseline is really a full copy
of the project's own data living under its own separate internal ID in
P6's database — so a value inside the baseline that points back to "which
project owns this row" needs to point at the BASELINE's own ID, not the
live project's, which is the opposite of what the first fix assumed.
Second, a real baseline row always carries the exact same full set of
structural fields (calendar, task type, status, and about a dozen more) a
live activity row does — Prosota's export had been writing only a
handful of the "obviously important" ones (dates, duration), which is
exactly the trap of guessing at a reduced field set instead of matching a
real, working example field-for-field.

## 2026-09-07 — Dashboard click-to-filter, widened past the first two examples

Maro's original ask for Power BI-style dashboard clicking used two
examples (a Critical Activities row, a Float Distribution bar), so the
first build only made schedule/milestone widgets clickable — after
testing, Maro pointed out most of the dashboard still wasn't clickable
and asked for risk, cost, and resource rows to work the same way.

The backend piece (get_related_records) had been built activity-only:
given a clicked activity, find whatever's really connected to it. Making
a risk or cost line clickable too meant the same lookup needed to run in
reverse — given a clicked risk, find whatever's connected to IT. Since
the same two connection types already existed both ways (a direct
database link, and the general-purpose causal-link table other features
already used), this turned out to be one shared function taking "what
kind of thing was clicked" as an extra input, not two separate systems.

One deliberate exception: the existing Top Risks and Risk Register
widgets already do something when you click a row (jump to the full Risk
Register page) — turning that same click into a cross-filter click
instead would have quietly broken an existing feature to add a new one,
so those two were left exactly as they were, and a different table
(Risk Ageing) got the new click behavior instead.

## 2026-09-06 — The P6 baseline fix gave up, and rightly so

After the second, much more thorough baseline-export fix (logged above)
still crashed a real re-import identically, Maro made a crucial point
that reframed the whole debugging session: it had genuinely worked
before this session's baseline work — no baseline in the export, but a
clean import — and every attempt at adding one broke the import
completely, not just partially.

That's the moment three failed attempts stopped being "try a fourth
guess" and started being "the wrong thing to keep guessing at." Three
meaningfully different versions of the same XML block (bare, ID-linked,
and a full field-for-field match against a real reference export) had
all failed with the exact same error, which is actually informative in
its own right: if changing the content three different ways changes
nothing about the outcome, the content probably isn't the problem — the
whole idea of bundling a baseline into this particular kind of re-import
file might just not be something P6 supports, a structural limit rather
than a bug to fix. Recognizing "I've run out of independent hypotheses
to test" and saying so plainly, instead of quietly trying a fourth
variation, was the right call — reverted the baseline part back out,
kept the other two genuine fixes (the ones that actually did work) in
place, so the import works again while the baseline question waits for
either a real P6 install to test against directly, or a more detailed
error than a bare "something was null" from Primavera's own importer.

## 2026-09-07 — Import works again, but Earned Value stayed at zero

With the baseline problem set aside, Maro re-tested and confirmed the
project name and Actual Cost were both now correct — but Earned Value
was still showing as zero, and asked directly: "did you set the physical
percent completes for the calculation?" That question named the exact
gap. P6 tracks percent-complete three different ways depending on which
one an activity is configured to use (physical progress, duration
progress, or units of work done), each its own separate field in the
file — and Earned Value is calculated from whichever one matches the
activity's own setting, not from a single generic "percent complete"
value. Prosota's export was declaring every activity as using the
"Physical" method, but never actually writing that method's own field —
so P6 had nothing to read for it and fell back to zero, even though the
generic percent-complete figure right next to it was correct all along.

## 2026-09-07 — One too many folders in the P6 hierarchy

With the import fully working, Maro noticed a cosmetic-but-real problem
looking at the actual hierarchy inside P6: it showed "Juniper" then
"Juniper" again then "Juniper Nursing Home" as three separate nested
folders before reaching any real building content — redundant headers
saying almost the same thing. The cause: the export always manufactured
an extra top-level folder named after the Prosota project itself, then
put the schedule's own real top-level folder underneath THAT — even
though the schedule already had its own single, natural top folder that
could have been the real root all along. Fixed by reusing that single
existing top folder as the export's own root directly, only falling back
to the extra manufactured folder in the rarer case where a schedule has
several disconnected top-level branches with no natural single root to
reuse.

Same conversation, a smaller follow-up: Maro asked for the Project ID
P6 shows to be a short abbreviation made from the project name's own
initials (e.g. "Juniper Nursing Home" becoming "JNH0001") rather than
the long hyphenated version being used before, matching the convention
P6 itself defaults to.

## 2026-09-07 — Remembering a project's own real P6 identity

A neat follow-up idea from Maro: for a project that was originally
imported FROM P6 in the first place, re-exporting it back out
shouldn't invent a brand new ID — it should reuse the exact ID that
project already has in P6, so a re-import updates the SAME project
there instead of quietly creating a second, disconnected copy of it.

Prosota already had a working pattern for exactly this kind of problem
— P6's own Activity ID has no matching column in Prosota's own data
model, so it's stashed as an invisible custom field on that activity
the moment it's imported, ready to be read back out again later. The
same trick now applies one level up: on import, if the file came with
a real P6 Project ID, it gets stashed the same way on the project's own
top-level row; on export, if that stashed value is there, it's reused
exactly as-is instead of generating a fresh one.

## 2026-09-07 — One more redundant layer, one level down

The earlier fix for the "too many headers" WBS problem removed the
extra manufactured top folder, but Maro's next real P6 screenshot showed
the exact same kind of redundancy had just moved one level down:
"Building 1," "Garage 1," and the rest were still showing up nested
UNDER "Juniper Nursing Home" as its own folder, when P6 already displays
the project's own name as the container above the entire folder
structure — so nesting a folder with almost the same name directly
underneath it just repeats the same idea twice again, one level lower
than before.

The fix follows the same principle as before, just applied one level
deeper: a folder that sits directly beneath the project's own top-level
folder now becomes a sibling of it instead of a child — flat, side by
side — while anything nested more than one level down keeps nesting
completely normally. The one thing that still needs the project's own
top-level folder to exist as a real destination is any activity with no
folder of its own at all (a project-wide milestone, say) — that still
needs somewhere real to attach to, so removing folders never means
removing that one anchor point entirely, only flattening the one
specific case that was reading as redundant.

## 2026-09-07 — Rolling up a percentage the right way, and a quick polish pass

Two smaller fixes rounded out this session. First, the Cost Plan's own
group and Total rows already summed Budget/Forecast/Actuals/Variance
correctly, but left % Complete and CPI blank — those are both ratios,
and simply averaging each line's own already-computed ratio would have
been mathematically wrong (a well-known real accounting mistake: a
small line at 100% complete and a huge line at 10% complete don't
average to a meaningful "55% complete" for the group). The correct way
is to recompute each ratio fresh from the group's own summed raw
figures — sum the underlying earned value and budget across every line
first, then divide those totals, never average the percentages
themselves. Variance Band (a colored status label like "On Budget" or
"Over Budget") got the same treatment, reusing the exact same threshold
logic a single line already used.

Second, a quick round of polish on the Milestone Timeline widget: more
breathing room on both edges of the timeline so the outermost dates
weren't reading as clipped, bolder axis labels (they'd been rendered in
the same faint grey as much less important text), a landscape-shaped
expanded view instead of the same tall popup every other widget uses,
and an optional dashed reference line marking "today" or any other
chosen date — the same idea P6 itself uses to show where "now" sits
against a project's own milestones.

## 2026-09-07 — Exporting and printing the whole Dashboard

The last big ask this session: every widget on the Dashboard needed to
be exportable to Excel and printable, the same way Resource Tracking
already could. Rather than guess at the shape, this got scoped up front
with two quick questions — one worksheet per widget in the Excel file
(so the real numbers land in a spreadsheet you can actually work with,
not a picture of the screen), and the whole grid printed as one flowing
page or set of pages, rather than one page per widget.

The tricky part: each of the ~50 widgets already computes its own
filtered, grouped numbers purely to draw itself on screen, with that
computation tangled up inside the same function that renders it. Rather
than untangle all ~50 of them (which risked breaking things that
already worked, for a large diff with no independent way to test it
live), a second, parallel function was written that recomputes the same
numbers in the same order, one case per widget, producing a plain table
instead of a chart or list. It's an accepted, disclosed duplication — if
a widget's own filtering logic changes later, this second copy needs
the same change or the exported file will quietly drift from what's on
screen — but it was the safer trade for a same-day, all-widgets-at-once
delivery.

Printing turned out to be the more interesting technical problem. The
on-screen dashboard is a free-form drag-and-drop board — every widget
sits at an exact pixel position the user chose. That's meaningless on a
printed page, which just flows top to bottom. The fix was to let widgets
fall back to a plain, ordinary stacked layout only when actually
printing, while leaving the on-screen drag-and-drop board completely
untouched otherwise. One extra wrinkle: a few widgets are charts built
on a charting library that sizes itself to fill whatever space its
container gives it — a container with no real height gives it zero
space to draw into, so the printed layout had to give every widget a
real, fixed height rather than "shrink to fit," or its charts would
have printed as blank rectangles.

Also worth a note for its own sake: an earlier attempt to hand this
whole feature off to a background agent burned a very large amount of
its own effort and reported back as if the work were still ongoing —
but a check of the actual project files showed literally nothing had
been changed. The honest, useful move there was to notice that
mismatch immediately (checking real project state rather than trusting
the agent's own summary) and simply do the work directly instead of
trying the same delegation again.

## 2026-09-07 — A second EVM ratio, rolled up the same careful way

A quick follow-up to the CPI rollup fix: Maro asked for SPI (Schedule
Performance Index — are we ahead of or behind where the schedule says we
should be, as opposed to CPI's "are we over or under budget") added
alongside it, rolled up the same way. The one thing worth getting right
here: SPI and CPI are built from genuinely different pairs of numbers
(one compares earned value against what was actually spent, the other
compares it against what should have happened by now on the calendar),
and only some cost lines even have a real schedule position to compare
against — a line with no link to the schedule has nothing meaningful to
roll into an SPI figure at all, so those lines are correctly left out of
the SPI sum entirely rather than diluting it with a comparison that
doesn't really apply to them.

## 2026-09-07 — A correction: per-widget, not per-dashboard

Maro corrected the export/print feature right after it shipped: "export
to xlsx and print" was meant per WIDGET, not for the dashboard as one
whole unit. The earlier version had built one Excel file holding every
widget on the board, and a "print everything" button that laid the
whole board out on paper. Both got reworked to act on just ONE widget
at a time — reusing the existing "expand this widget" popup as the
natural place for both actions, since it already isolates a single
widget on its own, rather than adding yet more buttons to an already
busy toolbar.

A smaller correction landed in the same message: the manual "pick a
data date" control added to the Milestone Timeline earlier that same
day was scrapped entirely — Maro wanted it to just always reflect
whatever date the working schedule itself is already set to, with
nothing to configure by hand.

## 2026-09-07 — Two bugs, one root cause

The "centered" fix from earlier turned out not to work, and Maro also
spotted a stray milestone dot sitting alone with no name or date next to
it. Both traced back to the exact same mistake: the widget had been
told to always stretch itself to fill 100% of its own container's
height — which sounds harmless, but it actively defeats "center me
inside a taller box," since a child that's forced to BE exactly as tall
as its container can never end up looking centered inside it; it just
becomes the container. That same oversized, artificially-stretched box
also explains the orphan dot — the surrounding space had been sized
around the stretched box rather than around what the timeline actually
needed to display, so the topmost row's own text label landed just
outside the area that actually got drawn, while its dot (sitting a
little closer to the middle) still made it in. Letting the widget size
itself to its own real content instead of forcing a fixed stretch fixed
both symptoms from the one underlying cause.

## 2026-09-07 — Two modules, two honest answers to "how averaged?"

Maro spotted something that looked like a real discrepancy: the same
project's overall percent complete read differently in the Cost module
versus the Scheduling module, even though both were supposedly showing
"percent complete" for the same thing. Worth taking seriously rather than
dismissing, since a mismatched headline number like that is exactly the
kind of thing that erodes trust in every other figure on the page.

Digging in, both numbers turned out to be individually correct — the gap
was in how each module chooses to average many smaller percentages up
into one overall figure, and the two modules had quietly picked
different, equally defensible answers to that question. Cost weighted
each line by how much money it represented (a bigger line moves the
average more). Scheduling weighted each line by how long it takes (a
longer activity moves the average more). Feed the same ten numbers
through both approaches and you get two different, both-legitimate
answers whenever the "expensive" activities and the "long" activities
aren't the same ones — exactly what was happening here. Maro's call,
once shown the comparison side by side: the Cost module should use the
same duration-based weighting Scheduling already uses, so the two
screens tell the same story about the same project rather than two
quietly different ones.

## 2026-09-07 — Nearly reverting a fix that was already right

Maro noticed SPI reading differently depending on whether a baseline was
assigned, and asked for an explanation first, no changes. Once shown how
the number was built, the instinct was that this felt too tangled and
should just always use the live schedule dates — a reasonable-sounding
simplification. Before making that change, it was worth checking what it
would break: two tests already existed proving the current, baseline-
aware behavior matches a real P6 export exactly on a real activity (75%
complete against the baseline dates, versus 0% against live dates — P6's
own report says 75%). Reverting to "always live" would have made the app
disagree with P6 on a case that was already nailed down. Flagged that
concretely and asked before touching anything; Maro said hold fire, so
nothing was changed. On reflection days later, tracing the same question
from budget instead of schedule, the logic clicked into place from the
other direction: once a baseline is assigned, the approved Budget At
Completion comes from that baseline, so the pace-of-work figure derived
from the same baseline's dates is measuring against that same reference
plan, not a different one — which is exactly what makes the two figures
comparable in the first place. Good reminder that "this feels
overcomplicated" is worth a second look before acting on it, especially
once something has already been checked against a real external answer.

## 2026-09-07 — A budget baseline that was missing its other half

A schedule import already saves a snapshot of the approved dates
(a "baseline") the moment it's promoted into the working schedule, but
the matching Cost side had no equivalent — the approved budget figure
had no saved reference point unless someone went and created one by
hand. Building that turned up a real ordering trap: budget line items
for a freshly-imported schedule don't actually exist until the schedule
is promoted (they get created in that exact moment, as a batch, for
performance reasons) — so trying to snapshot a budget baseline any
earlier than that would have snapshotted nothing at all. Moving the new
capture-and-approve step to fire right after that same promotion moment,
instead of back at import time, meant it always has real figures to work
from. A schedule with no costed work attached still gets an (empty)
baseline recorded rather than being silently skipped, and an existing
baseline someone assigned by hand is never overwritten by this automatic
one.

## 2026-09-08 — Letting a project choose its own forecasting formula

There's more than one textbook-correct way to project a final cost from
today's progress — assume today's variance keeps happening at the same
rate, assume it was a one-off and the rest goes back to plan, or blend
both cost and schedule performance together. Maro noticed the app only
ever showed one of these (silently), and asked for a setting so a project
could choose which one it wants to see everywhere, instead of that choice
being baked in unannounced.

The risk here wasn't the formula math — it was scope. The one shared
function this figure comes from is read from a dozen different places
across the app (Scheduling's own columns, Cost Plan, several dashboard
widgets, the Poe assistant). Missing even one of them would have meant
Poe telling a different forecast than Cost Plan for the exact same
project — the kind of quiet disagreement that erodes trust in every
number the app shows, not just the one that's wrong. Tracing every one of
those call sites by hand and pushing the new setting through all of them,
while making sure the deployed app still built existing behaviour by
default, was the actual work.

## 2026-09-08 — What prints, when nobody's watching it print

Two things had gone unnoticed for a while: printing a single dashboard
widget from its own pop-up was pulling in the whole page's header and
tabs behind it, and every colour on the printed page had vanished. The
first turned out to be simple — nobody had ever told the browser "hide
the rest of the page" for this specific print flow, since it was built
after the surrounding page already existed. The second had a real
explanation already sitting in this exact codebase from a much earlier
fix to a Gantt chart print-out: browsers throw away background colours
by default when printing paper, on the assumption you don't want to waste
ink filling in a solid box. The earlier fix only told the browser to keep
its colours for that one Gantt view — nothing told it to do the same for
every OTHER print-out that came later, so each new one quietly inherited
the same fade-to-white behaviour until someone happened to look at a
printed page with colour on it.

A neighbouring bug in the same area had a similar shape: a resource usage
chart was meant to turn a time period green once real spending had
actually happened in it, and yellow otherwise — but it was colouring
periods years in the future green too, the moment an activity had ANY
spending recorded anywhere on it, ever. The chart was checking "has this
activity ever recorded a cost" instead of "did this specific period
already happen" — a fact about the activity standing in for a fact about
time, which drift apart the instant a project has both a past and a
future.

## 2026-09-08 — Only ever showing a real number, never a plausible one

Asked to break Cost Plan's Budget/Actuals/Forecast figures down by year,
the tempting shortcut was to spread each one smoothly across time and
call it done. Told directly not to: a forecast is allowed to be a
projection (that's what a forecast means), but Actuals is a record of
what actually happened — smoothing it into a curve would let a screen
say a specific, confident-looking number for a month nothing was
recorded in, which reads as a fact even though nobody ever measured it.

The fix wasn't a smarter smoothing formula — it was accepting that
Actuals per year can only be as detailed as the real, saved snapshots
already sitting in the project's own baseline history, and no more
detailed than that. A year with a captured snapshot gets an honest
figure. A year without one gets a blank, not a guess. Budget got to be
real too, but for a different reason — it comes straight from the
resourced schedule (which activity is working when), so spreading it
across the calendar isn't inventing anything, it's just reading a fact
that was already there in a different shape.

## 2026-09-08 — Two wrong guesses in a row, on the same real project

A chart that's supposed to turn green once real spending happened, and
yellow before that, was showing green everywhere — including years in
the future. The actual bug (found earlier that same night) was real: the
check compared against a schedule's own "as-of" reporting date, and
silently skipped itself whenever that date had never been set, instead
of falling back to today the way the rest of the app already does
elsewhere.

But asked to explain WHY that fix hadn't changed the picture on one
specific real project, the answer given was "this project has never had
its own reporting date set" — stated as fact, without ever actually
checking. It was wrong: the project had a real, deliberately-set
reporting date the whole time, visible right in the app's own Reschedule
screen. A few messages later, a second guess landed the same way — "no
separate hours-actuals record exists in this app at all" — also stated
without checking, also wrong in the way that mattered: the app already
lets someone type actual hours instead of a raw cost figure and converts
it using a resource's own day rate, which is real, working, load-bearing
behavior, not a fact to be casually waved away.

Both times, the fix was the same: stop, go read the actual code and the
actual data instead of reasoning from what "should" be true, and check
before saying something as settled fact. Once that discipline was
applied properly — pulling the real schedule-period record over the
API, reading the actual conversion function line by line — the true
answer to "why didn't the chart change" turned out to be a genuinely
different, more interesting bug entirely (the chart's own colouring
logic, once you look at real data with a real captured baseline in it,
was still only drawing one number where three were needed — see the
next entry). Getting confidently wrong twice on the same night, on
things a five-minute check would have caught, is exactly the failure
mode "verify before asserting" exists to prevent — confirmed here the
hard way, in front of the person who actually knows the domain.

## 2026-09-08 — One bar becomes three

The Resource Usage Profile chart drew one bar per time period, and
picked its colour based on whether real spending had ever been
recorded anywhere on the underlying work. What was actually needed, once
properly understood: three separate figures side by side for any period
that's already happened — what was planned, what was actually spent,
and what the current best guess at the final total looks like — and two
figures (planned, and current best guess) for a period that hasn't
happened yet, since nothing can have truly been spent on the future.

The planned figure was already real and already correct — it comes
straight from the resourced schedule. The other two needed a source of
real history to draw from, which turned out to already exist in a
different form: every time someone saves a named snapshot of the cost
plan, that snapshot silently becomes a permanent, dated record of
exactly what was spent and forecast at that moment. Reading that
history back out, per line item, per snapshot, in order, is enough to
answer "what changed between this period and the last one" using only
real recorded numbers — never a smoothed guess. The one deliberate
exception, agreed on directly rather than assumed: the future-looking
"best guess at the final total" figure is allowed to be an estimate,
spread across whatever time is left on a piece of work, because a
forecast is supposed to be a projection — unlike money actually spent,
which either happened or it didn't.

## 2026-09-16 — A stuck spinner that was never actually stuck

Every module except one (the one whose loading path happens to be built
differently) sat on "Loading…" forever on a work laptop, on a network
sitting behind a corporate proxy. Two earlier fixes that night — a
25-second timeout on the shared API client, and a real error state on
the post-login landing page that had previously mistaken "the request
already failed" for "still loading" — were both real, separate bugs.
Neither was the actual cause here, because both only bound the request
after it left the browser, and this one never did: every API call
first has to wait on a token fetch to a completely different domain
(Auth0's own), outside the shared client entirely, and that fetch was
never bounded by anything. A proxy that stalls the auth domain stalls
every request in the app before axios's own clock even starts.

The real cause, once the work laptop's own browser console was actually
read instead of guessed at, was a different failure shape entirely —
not a hang at all, but a fast, real 403 with nothing recovering from
it: the cached Auth0 session had no refresh token left to renew with,
so the forced re-fetch after every 401/403 failed the same way forever,
and nothing downstream ever surfaced that as an auth problem — it just
looked like nothing had loaded. This exact failure had already been
worked around by hand before (clearing browser storage, not logging
out — a distinction that matters because they clear different caches).
Automating that — clear only Auth0's own cached keys, then send the
user through a real sign-in redirect — is what actually closed it,
because a fresh sign-in is the one thing that reliably re-issues a
refresh token the same way the very first login did.

The lesson isn't "add more timeouts" — two genuinely correct timeout
fixes were shipped first and neither one was the fix, because a timeout
only helps once a request has actually been dispatched, and this bug
lived entirely in the step before that. The console showing a fast,
clean 403 rather than a stalled connection was the one piece of
evidence that mattered, and it was only available at all because it
came from the actual hardware/network where the bug reproduced — not
something reproducible locally.

## 2026-09-25 — "403" meant two different things, and a guard that never reset

The 2026-09-16 auto-recovery for a missing refresh token had two gaps
that could still leave modules looking permanently stuck. First, the
guard that stops redirect loops was a flag in sessionStorage that was
never cleared. sessionStorage survives the login redirect in the same
tab, so after one re-login, any later failure in that tab (a refresh
token expiring hours later) silently skipped the recovery. The flag
now expires after a minute and is cleared as soon as a token fetch
succeeds. If recovery really can't work, the user now sees a "Sign in
again" screen instead of a blank module.

Second, the backend answered a request with *no token* using 403, the
same code as "you're not allowed to do this". The frontend couldn't tell
the two apart, so it treated every permission refusal as a broken login,
forcing a token refresh and, on a stale device, a full sign-in. A
missing token is now a 401, 403 only ever means "not allowed", and
only a 401 triggers the refresh. Using the right code for each case
removed a whole class of confusion.

An unrecoverable session detected at startup now redirects to sign-in
immediately. Before, the app mounted anyway and every module fired
requests that were doomed to fail. The backend also stopped calling
Auth0's /userinfo on every request for users whose stored email is
still a placeholder. That call was rate-limited and slow, and ran on
every single API request.

Bundle pass: one shared file (the schedule-generation helpers) imported a
three.js-heavy 4D file just to read one list of category names. That was
enough to make the Scheduling, Costs, Risks and ICD screens download the
whole 3D engine. Moving the list into its own small file cut those
screens' JavaScript from about 1.2 MB to about 120–450 KB. The same "one
static import drags in a whole module" shape explained the rest: the
letterhead editor (pulling in all of Scheduling) and the spreadsheet
parser inside Poe. Both now load only when they're actually opened.

## 2026-09-25 (later) — The real blocker was the network, and the server was on the wrong continent

Once the auth fixes were live, the work laptop's console showed the real
pattern: only POST requests failed, each with a 403 that came back in
about 40ms carrying a 15kB page. The Prosota backend can't answer that
fast, and it never sends a page like that. It was HS2's web filter, which
lets pages load (GET) but blocks sending data (POST). 4D worked because it
opens using only GETs. Switching the three "find or create the period"
startup calls to GET got every module loading. Saves are still POSTs, so
fixing those on that network is up to HS2 IT (allowlisting the domain).

Along the way, every module turned out to sit on "Loading…" forever when
its startup call failed, because it only stopped loading once it had a
period. Modules now show the error, with a Retry button, and say whether
Prosota or something in between refused the request.

The slowness had a separate cause, spotted in Vercel's own response
header (`X-Vercel-Id: lhr1::iad1`). The backend ran in Washington DC
while the database sits in London, so every database step crossed the
Atlantic twice. Pinning the backend to London (`"regions": ["lhr1"]`)
made it noticeably faster. The general lesson: when every request has
the same fixed delay regardless of size, look at where things run
before looking at the code.

## 2026-09-28 — Realistic Materials mode, and a GPU cost hiding in one line

A new render mode, Realistic Materials, gives surfaces a real-world look
(concrete/render, glass, metal, grass, brick, timber). It matches each
surface by the *names* in the IFC (surface style, then material, then
IFC type plus transparency for window glass), never by colour. Anything
unclear is left as imported and flagged in a mapping list, where a
person picks the class. That's how the clinic's bright green roof
became grass: its IFC only calls it "Default Roof", so no rule could
safely guess.

Walls with layers needed care. The first rule used the outer layer,
which made stud-and-plasterboard walls come out as metal. Hidden core
layers (studs, insulation, furring) are now skipped in favour of the
other face.

The expensive lesson was performance. The first version made a
6-million-triangle model 2–4× slower. Timing each piece on the GPU
found the cause: one extra integer value passed from the vertex step to
the pixel step of the shader. Packing it into a value that was being
passed anyway brought the overview from 53ms to 15.6ms a frame (plain
PBR is 14.9ms). The general lesson: measure the GPU directly
(EXT_disjoint_timer_query) and remove pieces one at a time. Every guess
before that (texture filtering, the glass, lookup tables) was wrong.

## 2026-09-29 — Why the Baseline pane lagged, and why its glass looked different

Two follow-ups on the same clinic model.

The glass looked clearer in the Baseline pane because the pane was
following the IFC's own transparency (the window glass is set to 10%
opaque) while the main view ignored it. Both now use the IFC value.

The orbit lag was almost entirely the Baseline pane. To show a second
copy of a model it rebuilt every element as its own mesh: about 60,000
of them, or 118,547 draw calls a frame. That took 3.5–8.3 seconds of CPU
per frame, even though the main view draws the same model in a handful
of calls. The pane now clones the batch itself, sharing the same
geometry, and costs 5ms a frame. Lesson: when two views of the same
data perform very differently, compare draw calls first.

## 2026-09-29 (later) — Why Generate Schedule failed on the clinic models

Production answered with a bare 500 and no detail. Running the same five
IFCs against the local backend gave the real error at once: a
duplicate-key violation on the rule that each element links to an
activity only once. The cause was in the models, not the code's size or
speed. `Eng-ELE.ifc` and `Eng-MEP-Optimized.ifc` both contain the same
2,048 light fittings under the same GlobalIds (the MEP model already
includes the electrical content), so the "Lighting" activity got every
fitting twice.

Generation now counts each GlobalId once, and the server skips any
repeated reference instead of failing the whole request. Lesson: a
bare 500 from a big import is worth reproducing locally with the same
files before guessing at limits. Here it wasn't a size or time limit.

That left the duplicate copies in the MEP model visible during 4D
playback, since links were applied only to the first model with each
GlobalId. That's fixed too (see below).

## 2026-09-29 (afternoon) — 4D playback, 60 old test failures, mechanical plant, excluding collections

**Duplicate elements now animate in every model.** A schedule link
stores an element's GlobalId, not which file it came from. Playback used
to stop at the first loaded model containing that GlobalId, so the MEP
model's copies of the shared light fittings never faded in. It now
applies the link to every model that has it. On the clinic models,
visible MEP pieces before the project start went from 6,878 to 420 (the
genuinely unscheduled remainder).

**The 60 old backend test failures were stale tests, not bugs.** In
August, file uploads moved to going straight from the browser to
storage (Cloudflare R2), with the server only recording where the file
landed. Nine test files still sent the file to the server the old way.
The fix was a stand-in for R2 that keeps files in memory during tests,
plus rewriting those uploads as "get an upload link, put the file,
register it". The tests now run without real storage credentials, and
the full suite passes: 966 passed, 0 failed.

**Mechanical plant was never scheduled.** The schedule scan only
considers IFC classes on its list. VAV units, fans, air handling units,
chillers and tanks (`IfcFlowMovingDevice`, `IfcEnergyConversionDevice`,
`IfcFlowStorageDevice`) weren't on it, so about 160 items across the
clinic's MEP/HVAC/ELE models were never linked and stayed visible
through the whole animation. They now go into a new "Mechanical
Equipment" category, set in place just before the ductwork and piping
that connects to it. They deliberately skip the name keywords used for
duct and pipe runs, because a "VAV Unit - Single Duct" would otherwise
be filed as ductwork.

**Excluding collections from Generate Schedule.** The wizard's first
step lists your collections; anything in a ticked collection stays
loaded and visible but isn't scheduled or animated. The motivating case
was landscape inside a single architectural IFC. Checked on the Arch
model: 2,586 linked elements, and 2,583 with a 3-element collection
excluded.

**Why Realistic Materials looked different in production.** The green
roof only became grass locally because it was mapped by hand, and those
mappings are saved per browser and per project. Production had none
yet. The IFC calls the roof "Default Roof" with no material, so it
can't be matched automatically.

---

## 2026-09-30 — 4D clicks: the viewer stops redrawing when nothing changes

**The problem.** Vercel Speed Insights rated /4d's INP (how long a click
takes to show its result) at 376 ms, "needs improvement". Measured on
the hospital model: React's own work per click was under 10 ms, but the
3D view redrew the unchanged scene every frame at about 72 ms of GPU
time (shadows about 31 ms, ambient occlusion about 13 ms). Each click's
repaint waited behind one or two of those frames, so a click took
200–300 ms to show.

**The fix.** The viewer (and the Baseline comparison pane) now only
redraws when something changes: mouse, wheel or keyboard input on a
view, any UI change, the timeline date moving (playback, scrubbing,
video export), the camera moving, or animated GLB models. Otherwise it
draws one frame a second as a safety net. Clicks went from 190–470 ms
to 16–40 ms. This is `IdleRenderDriver.tsx`; the canvases use
three.js/R3F's "demand" mode.

**Two lessons.**
- The first diagnosis was wrong. The slow tab was running 22-hour-old
  code, and I built a fix for "mirrored elements" before counting them.
  Every real IFC here has zero. That fix was reverted unshipped. Profile
  on freshly loaded code, and count a data assumption in the real files
  before building on it.
- Tiny floating-point noise counts as "movement". The camera controls
  recompute the camera every frame with about 1e-16 of noise, so an
  exact "has the camera moved?" check kept the viewer awake forever. The
  check now uses a small tolerance.

**Follow-up: the leftover long task.** After the fix above, selecting
an element or pressing Select All still caused one ~255 ms freeze just
after the click. The browser's long-animation-frame timing named the
code: whenever a model became the active one, the app rebuilt that
model's whole spatial tree (one call per element) only to read its
length unit. The measurement tool did the same on every measurement.
Now the unit is read straight from the model's IfcProject record and
remembered per model: 1.7 ms the first time, instant after that, same
answer (0.3048, feet, on the hospital model).

## Models missing after reload: the 25-second timeout (2026-09-30)

**Symptom.** On every reload, the same two large IFC files (CON and MEP
"Optimized") failed with "timeout of 25000ms exceeded". The smaller ones
loaded.

**Cause.** On 2026-09-16 every API request got a 25-second limit, so a
request that never answers can't leave a screen stuck on "Loading…".
That limit is a *total* time. It suits small data calls, but model files
are large and all of them download at once on reload, sharing the
connection. The biggest ones were still downloading healthily when the
clock ran out.

**Fix.** Large downloads (models, 4D videos, site captures) now use
`downloadLargeBlob` in `lib/api.ts`. It has no total time limit. It only
gives up if **no data at all** arrives for 60 seconds. A slow but
working download finishes, and a dead connection still fails.

**Lesson.** A global safety net such as a timeout also catches the
legitimate slow cases. When one is added, list which requests are
expected to take long (file downloads, long server jobs) and exempt them.

**Follow-up: making reloads actually fast.** A longer timeout only lets
slow downloads finish. The real waste was that every reload downloaded
every model again (about 189 MB for the clinic set). The download link
is a freshly *signed* URL each time, so the browser's normal cache never
recognised it as the same file. A model's bytes never change under the
same id, because a re-import creates a new id. So each model is now kept
in the browser's on-disk Cache Storage, keyed by project and file id. It
goes in after the first download, or straight after an upload. Reloads
read it from local disk. Stale entries (deleted or replaced files) are
removed on each restore.

**Then compression, for first loads.** IFC and OBJ files are plain text,
so they're now gzipped in the browser before upload. The MEP file goes
from 126 MB to 30 MB (1.7 s to compress, 0.4 s to unpack); CON goes from
19 MB to 3.7 MB. The server doesn't know or care. On download, the app
checks the first two bytes for gzip's fixed signature (`1f 8b`) and
unpacks only if it's there. No IFC, OBJ, GLB or FBX file starts with
those bytes, so every file uploaded before this still loads unchanged.
Existing files only get smaller if they're re-imported. A round-trip
test on the real MEP file came back byte-for-byte identical.

## Cloud2BIM removed (2026-09-30)
Per Maro, "Generate IFC" from a point cloud is gone: the vendored library,
its endpoint, its tests, and PyYAML/tqdm, which only it used. Scan upload,
E57→XYZ Convert, Load and Progress Variance all stay. Convert also now
opts out of the 25 s request limit, since a big E57 legitimately takes
minutes.

## Presets, HDRs and textured OBJs now save properly (2026-09-30)

**Material presets.** Textures used to upload *through* our own server.
On Vercel, one request can carry at most 4.5 MB, so saving a preset with
a real high-res texture would fail in production. It's the same trap P6
import hit in September. Textures now go straight to storage with a
one-time signed upload link, and the server only records where they
landed. Replacing a texture now gives it a new id. That lets the browser
cache textures by id without ever showing an old one.

**HDR/EXR environments.** These used to vanish on every refresh. Each
project now keeps one saved environment (new `environment_maps` table).
Uploading a new one replaces the old one, and Clear deletes it.

**Textured OBJ sets** (OBJ + MTL + dozens of JPGs). The model store holds
one file per model, so the set is packed into a single "bundle" file: a
short fixed header, a list of file names and sizes, then the files back
to back (`fileBundle.ts`). On restore the app spots the header and
unpacks it. Tested on the real MatterPak export: 66 files, 79.6 MB,
stored as 51.3 MB, every file byte-for-byte identical.

**One shared helper.** Models, textures and HDRs all use
`lib/fileCache.ts` for local caching and upload compression, instead of
three copies of the same code.

**Follow-up: retrying dropped downloads.** On the next reload a *different*
file (Arch) failed with a plain "Network Error": the connection itself was
cut mid-download. The file changes every time, so it's transient, not a
bad file. Large downloads now get three attempts (2 s, then 5 s apart).
Real "not found"/"forbidden" answers aren't retried, because retrying
can't change them. Tested against a local server that deliberately cuts
the connection: it succeeds on attempt 3, a 404 fails at once, and a
permanently dead link gives up after 3 tries.

## Scheduling crash when collapsing WBS: React error #185 (2026-10-01)

**Symptom.** Collapsing WBS rows in Scheduling crashed the page with
"Minified React error #185", which means "Maximum update depth exceeded".
A component kept updating itself until React stopped it.

**Finding it.** Production code is minified, so the stack trace only
gave a file name and character position. Rebuilding the same commit with
source maps (`vite build --sourcemap`) and checking the code was
byte-identical to the live file let that position be mapped back to
`GanttChart.tsx`, inside `Scheduling.tsx`.

**Cause.** One derived list (the UDF definitions that Filters/Highlights
use) was rebuilt with a plain `.filter()` on every render. Anything that
depends on a value rebuilt every render also changes every render. That
chain reached `visibleActivities`, the list both the table and the Gantt
draw from, so their "which rows are on screen" calculations re-ran on
every render, not just when data changed. Collapsing WBS shortens the
list, the browser moves the scroll position, the row window shifts, and
each of those renders triggered another one.

**Fix.** Wrapped that list in `useMemo`, so it (and everything downstream)
only changes when its inputs change.

**Lesson.** In React, a value built inline during render (`.filter()`,
`.map()`, `{...}`) is new every time. If it feeds a `useMemo`/`useEffect`
dependency list, that memo or effect stops being one.

## 2026-10-02 — Section box didn't cut a multi-model (federated) set

**Symptom.** With 5 models loaded (Arch, CON, ELE, HVAC, MEP), Select All
then + Add drew a section box, but nothing was cut.

**Cause 1.** Each section box is saved against one model, and it only
clipped that model's own geometry. Select All makes the last-loaded model
the "active" one, so the box went there and the other four models passed
straight through it.

**Cause 2.** Select All gathers element IDs from every model into one list.
But IFC element IDs (expressIDs) are only unique within their own file, so
looking them all up inside one model matched unrelated elements and gave
the box a wrong size.

**Fix.** A whole-model box now cuts every loaded model (like Navisworks). A
box created from a selection spanning several models wraps those models.

**Lesson.** An ID is only meaningful inside the scope that issued it. When a
selection can span several files, check that before treating IDs as global.

## 2026-10-02 — Realistic mode looked washed out ("negligible difference")

**Symptom.** After adding sun, sky and AO to Realistic mode, the building
still rendered pale, bluish and flat compared with a reference render.

**Cause.** Two things. (1) The Ambient Occlusion post-processing chain turns
off the renderer's tone mapping (the step that squeezes very bright light
values into what a screen can show) and never applied its own, so anything
brighter than "white" just clipped to white. (2) The sky's light was so
strong that its blue fill swamped every material colour.

**Fix.** Added tone mapping back as the last post-processing step, and turned
the sky light down (0.4) while strengthening the sun (3.5). Values were
chosen by rendering a stand-in building with the real components in a small
throwaway test page and comparing screenshots, not by guessing.

**Lesson.** For visual tuning, get a real picture before shipping. A
throwaway test page that needs no login is a quick way to get one.

## 2026-10-02 — "Cannot enlarge memory" when importing a large IFC

**Symptom.** Importing a Snowdon IFC failed with "Aborted(native code called
abort())"; the console showed "Cannot enlarge memory ... limit is 4294901760
bytes".

**Cause.** web-ifc (the IFC reader) is compiled to 32-bit WebAssembly, which
can never use more than 4 GB, the same limit old 32-bit programs had. It isn't
a setting. The app ran every model through one shared web-ifc engine and kept
each model open for property lookups, so all loaded models shared that one
4 GB.

**Fix.** Each model now gets its own engine (its own 4 GB), and that engine
is thrown away when the model is unloaded, which actually frees its memory.

**Lesson.** A hard platform limit can often be sidestepped by splitting the
work across separate instances rather than trying to raise the limit itself.

## 2026-10-02 — Lag adding/removing a section box, orbiting, and navigating

**Section box.** three.js builds a separate compiled shader (the small GPU
program that colours each pixel) for each *number* of clipping planes. Going
from no box (0 planes) to a box (6 planes) forced every material's shader to
be rebuilt, which took over a second in a test. Now every material always
carries 6 planes. When there's no box they sit a billion units away and cut
nothing, so adding or removing a box only moves planes and never rebuilds
shaders (about 1 ms).

**Orbiting.** Shadows were being redrawn every frame while orbiting, even
though turning the camera can't change them. They're now frozen during a drag
(and redrawn on zoom or release). Ambient Occlusion now runs at half
resolution in the live view.

**Navigating.** The hidden 4D screen was being fully redrawn on every page
change. It's now skipped unless 4D itself is being opened or closed.

**Lesson.** Measure first: the section-box cost was invisible in code review
but obvious in a 20-line timing test.

## 2026-10-02 — Scheduling page froze briefly when opened

**Cause.** A profile (a recording of where the browser spends its time) of
opening the page showed most of the time going into the *print layout*, a
hidden copy of the whole schedule that's only used when printing but was being
built every time the page opened, for every activity. Date formatting was also
slow because it rebuilt its formatter for every single date shown.

**Fix.** The print layout is now built only at the moment of printing (via
the Print button or Ctrl+P) and thrown away afterwards. Dates reuse one shared
formatter. Opening the page now does about 70% less work.

**Lesson.** Hidden isn't free: anything rendered with `display: none` still
costs the full price to build.

## 2026-10-02 — Realistic ground still sat far below the building

**Cause.** The ground height was worked out from "the bottom of each mesh",
but to draw fast the app merges nearly all of a model's elements into one
big combined mesh. Five models gave only about three samples, each covering
a whole model, so the result was still just the lowest point of everything
(deep foundations).

**Fix.** It now looks at every individual element inside those combined
meshes, groups their bottoms by height, and puts the ground at the lowest
level where at least 1% of elements start. Tested on two real federated
models (Hospital and Snowdon): both now sit on the ground at ground-floor
level. There's also a new "Ground" checkbox to turn it off.

**Lesson.** When an app merges things for speed, any count or statistic
over "meshes" stops meaning "elements". Check what the data actually looks
like before trusting a statistic about it.

## 2026-10-02 — Orthographic view (Blender-style)

**What.** 3D View Properties → Projection now offers Perspective or
Orthographic, and Numpad 5 toggles between them like Blender. Orthographic
removes perspective: parallel lines stay parallel and sizes don't shrink with
distance, which is how plans, sections and elevations are drawn.

**How it stays smooth.** When you switch, the view keeps the same direction,
the same orbit pivot and the same apparent size, so nothing jumps. In
orthographic, zooming changes a "zoom" value instead of moving the camera,
so things that sized themselves by camera distance (markers, path arrows,
shadows) now use an equivalent distance instead.

**Glossary.** *Orthographic projection*: a view with no perspective, where an
object's size on screen doesn't depend on how far away it is.

**Lesson (tooling).** Windows PowerShell 5.1 reads files using the old
Windows character set unless told otherwise. Using it to rewrite a source
file garbled every special character in it (dashes, × signs). That was
caught by an unexpectedly large diff and fully restored, so always check the
size of a diff before committing.

## 2026-10-02 — Animation profiles: domino effect and better colour input

**Domino / offset.** Each animation profile has a new "Offset (domino)"
slider. At 0% every element linked to an activity animates together, as
before. Above 0%, elements take turns in the chosen order (along X, along Y,
bottom to top, or random, optionally reversed). At 50%, for example, the
first element animates during the first half of the activity and the last
during the second half.

**Colours.** Colour from/to now has a hex box (typing "f59" works as
"#ff5599"). The picker opens over the panel instead of being cut off by it,
and it shows the colours this project's profiles already use.

**Lesson.** The backend quietly discarded any profile setting it didn't
recognise. A new option has to be added on both sides, and a test that saves
and reloads it is what proves that.

## 2026-10-02 — Capture at a chosen moment; video over a chosen range

**What.** In ⚙ Render/Capture settings: "Capture at" picks the moment an
image is taken, and "From"/"To" pick the stretch of the timeline a video
covers. They're typed in whatever unit the Animation Timeline shows (date,
seconds or frames). Left empty, they behave as before (current position;
whole schedule).

**How capture stays exact.** Instead of moving the timeline to the chosen
moment and back, the 3D view is told "pretend it's this moment" just for
the capture. The timeline never moves, so nothing needs restoring, and it
works even while the timeline is playing.

## 2026-10-02 — Falling elements that never landed; camera keyframes left behind

**Floating elements.** Elements using "Fall Down Z" stayed hovering above the
model after their activity finished. Whenever a profile is edited, the 4D
view re-reads each element's normal resting position. But it was doing that
while elements were mid-fall, so a raised position got recorded as the
element's "resting" position and it never came back down. Now an element
that's already animating keeps its true resting position; only something
you've genuinely moved gets re-read.

**Camera keyframes.** Deleting a camera didn't delete its keyframes, so its
track stayed in the timeline. They're now deleted together.

**Lesson.** When something is moving on screen, any code that "reads where
it is now" can catch it mid-motion. Remember the original value instead.

## 2026-10-02 — Generated schedule put ductwork before the floor above it

**Symptom.** On the Medical Clinic, the generated 4D sequence showed
ground-floor ductwork hanging in mid-air before the beams and slab above it
existed.

**Cause.** The generator grouped work by storey *name*. The architectural,
structural and HVAC files call the ground level "First Floor", but the
electrical and MEP files call the same level "Level 1". They became two
separate "storeys", and the MEP one got slotted into the structural
sequence in the wrong place.

**Fix.** Levels are now built from *elevations* across all files, and every
element is placed by where it physically sits, never by its storey's name.
A floor's ducts and pipes also now wait for the structure of the floor
above, which they hang from. Tested on the real five-file model: ground-floor
MEP now starts after the slab above it is complete.

**Also today.** Realistic material colours no longer flip back to the
original colour during playback, materials can be given any colour, and
orthographic view now works when looking through a camera.

**Lesson.** In a model made of several discipline files, names are each
author's own choice. Measurements like elevations and positions are what
the files actually agree on.

## 2026-10-02 — Print didn't include columns turned on in the working view

**Cause.** The printed schedule had its own separate, hand-written list of
columns. Seven columns added to the working table later (3D Elements, Browse
Elements, 3D Profile, the three % Complete variants, BL Budget) were never
added to that list, so turning them on changed the screen but not the print.

**Fix.** All seven now print, and the printout follows the working table's
column order. Checked in the Page Setup preview.

**Lesson.** When two lists have to stay in step, have one follow the other
rather than keeping two copies, or the second one quietly falls behind.

## 2026-10-02 — Roof turned green after clicking; slow orbit in Realistic mode

**Green roof.** Clicking an element pulls it out of the combined mesh into
its own. For textured materials like Timber, its displayed colour is the
texture multiplied by "how much the colour has changed since import". The
roof's imported colour was pure green (no red, no blue), and the formula
divided zero by a small number for those channels, giving zero instead of
"unchanged" and wiping the timber's red and blue. A tiny offset on both
sides fixes it. Reproduced on the real model and confirmed.

**Orbit speed.** Measured on the real five-file model: each frame draws about
6 million triangles, three quarters of them from the MEP file. Shadows and
glass transmission each draw the whole scene again. While you drag, the
shadow map is already frozen, and now the glass also switches to the simple
kind until you let go, so dragging draws 6 million triangles instead of 18
million.

**Also.** Selecting elements now narrows the Realistic Materials list to just
the materials they use.

## 2026-10-02 — "Simplify while orbiting"

**What.** While you drag to orbit, anything too small to see on screen
(under about 5 pixels — mostly MEP fittings) is hidden, and comes back the
moment you let go. Things near the camera stay, so close-up interior views
keep their detail. It's on by default and can be switched off in 3D View
Properties → Effects.

**Effect.** On the five-file Medical Clinic, about two thirds of elements
drop out during a drag at an exterior view, while the building still looks
complete. Together with the earlier shadow and glass changes, an orbit
frame now draws roughly 1.5 million triangles instead of 18 million.

## 2026-10-02 — Pad footings formed after their columns

**Cause.** The Medical Clinic model hangs its 38 pad footings on the
"First Floor" storey (0.00 m) even though they're physically down at footing
level (−1.00 m) with the strip footings. The new level logic only ever moved
elements *up* to where they physically sit, never down, so these footings
were scheduled with the first floor, after the footing-level columns.

**Fix.** Foundations and piling now always go to the level they physically
sit at, up or down. On the real model, all 96 footings now come first, with
the columns after them.

## 2026-10-02 — Ground slab poured after the steel frame above it

**Cause.** The steel beams at 4.57 m were grouped with the ground level
(the level they stand above), so "First Floor — Slabs", the ground slab,
came after them.

**Fix.** Frame members now belong to the floor they *form*: beams and slabs
by their top, columns by the first floor above their base. Walls, services
and finishes still belong to the floor they stand on. Each floor now builds
as columns → beams → slab, and the ground slab sits with the ground level.

**Follow-on.** That exposed one more case: the services *under* the ground
slab were waiting for the slab above them, the rule meant for ceiling
ducts. On the foundation level that rule is now reversed, so below-slab
services go in before the ground slab.

**Result on the real model.** Footings → columns → below-slab services →
ground slab → next floor's columns → beams → deck → services below that
deck, and so on up to the roof.

## 2026-10-03 — Partition walls stood before the beams above them

**Cause.** Interior partitions run up to the underside of the floor above,
so on site they go in after that floor's beams and deck. Only ducts and
pipes had the "wait for the floor above" rule, so the ground-floor
partitions were built before the steel above them.

**Fix.** Non-structural partitions now follow the same rule as ceiling
services. On the real model, the ground-floor partitions start after the
second-floor deck, and the second-floor partitions after the roof slab.

## 2026-10-03 — Comparison views weren't exclusive; HUDs per view

**Bug.** A comparison view scoped to the "Footing" WBS still showed most of
the building. Each IFC element is identified by a number that is only
unique *inside its own file*. With five discipline files loaded, the
footing numbers also matched unrelated walls, ducts and pipes in the other
four files. The fix is to match on *file + number*. The main viewport's
Isolate had the same weakness across files and is guarded too.

**Lesson.** In a federated model, an element ID without its file is
ambiguous. Any set of element IDs must carry the model it came from.

**Feature.** Radial Charts and Timeline Strips each get a "Show in"
setting: the main view or comparison View 1–3. Timeline Strips are now a
list instead of one per project, so each view can have its own strip and
scope. Exports draw every widget inside its own view. A database migration
was needed and has been run on production.

## 2026-10-03 — Fall Down Z took minutes to start animating

**Symptom.** After putting Fall Down Z on several large activities, every
element showed at every date for a long time, and again after each reload.

**Cause.** The model draws most elements through one shared "batch", which
is cheap. A profile that moves elements pulled each one out into its own
mesh, which is expensive: thousands of them on the Ductwork activities, in
Realistic mode, and again inside every comparison view. Until that finished,
the timeline hadn't set anything up, so nothing was hidden.

**Fix.** Falling or sliding elements now stay in the batch, and their
position inside it is shifted instead. Rotating, scaling and growing
profiles still need separate meshes. One small visual difference: like the
Default profile, batched elements appear at their start instead of fading
in gradually.

## 2026-10-03 — Isolate fixed across models; comparison views independent

**Isolate across models.** Isolate stored element numbers without their
file, and numbers repeat across discipline IFCs. Isolating a structural
element and an architectural one also showed whatever architectural element
shared the structural number. Isolate now stores "file + number" everywhere,
including saved views (older saved views are converted when opened). Tested
live: isolating two activities across two models showed exactly their 320
elements, and none of the 111 colliding numbers leaked.

**Comparison views ignore the main view's Isolate.** The views copied the
main view's visibility, including Isolate, so isolating one wall emptied
the Footing view. Each view now starts from the full model (minus Hide) and
applies only its own collection or scope. To focus a comparison view, use a
Collection.

**Less lag while orbiting.** Comparison views now also hide tiny elements
and use the cheap glass while the main view is being orbited, as the main
view already did.

## 2026-10-03 — Grow in comparison views; scoped views leaking a slab

**A slab showing in the wrong scoped view.** A First Floor slab with a Grow
profile appeared in the view scoped to the Second Floor. Grow can't run on
an element still inside the shared batch, so playback pulls it out into its
own mesh. In a comparison view that happened after the view's scope had
already hidden the element. The new mesh didn't keep the "hidden" setting,
and playback treats "no setting" as "shown". Now an element pulled out of
the batch keeps whatever hide/isolate/scope setting it had there.

**Grow not playing in comparison views.** Grow works by sliding a cut-off
(clipping) plane across the element. three.js ignores clipping planes
unless the renderer has a setting switched on. The main view always had it
on; the comparison views never did, so Grow elements just showed whole.
Fall worked because it moves the element instead of cutting it. Comparison
views now switch the setting on. Some elements share their material with
the main view, though, and the main view's Section Box planes live on that
material. So while a comparison view draws, it temporarily swaps those
planes for harmless ones and puts them back straight after. That way the
main view keeps its Section Box and the comparison views stay uncut, as
before.

**Follow-up: checking Grow live.** Maro still saw the slab fading in whole
in the First Floor view. Checking production directly showed the deployed
code working: the view's cutting planes and opacity matched the main view's
exactly, element by element, and the view drew the partly grown slab. Most
likely Maro's tab had loaded before Vercel finished deploying. One real
weakness did turn up: Grow measures the element's box once and keeps it, and
on a comparison view's very first frame the copied model's parent positions
aren't calculated yet. If the playhead is already inside a Grow window at
that moment, the box can land in the wrong place for good. The measurement
now updates the parents first.

## 2026-10-03 — HDR in orthographic, any-colour backdrop, quieter materials panel

**HDR missing in orthographic.** Maro uploaded an HDR with "Show as
background" on, but the main view showed a pale grey-blue gradient. The view
was orthographic. three.js draws an HDR sky as a tiny cube around the
camera, which only fills the screen under a perspective camera. In
orthographic it shows as a small square, so the previous fix had swapped in
a flat gradient, which hid any HDR. Now, while orthographic, the sky is drawn
through a perspective camera pointing the same way, with the same field of
view, into a texture, and that texture is used as a flat backdrop (flat
backdrops work in both projections). It's redrawn only when the camera turns,
the window resizes or the sky changes. A throwaway test page showed the
orthographic backdrop matching a perspective render exactly: same
orientation, marker position and brightness.

**Solid Background in any colour.** "White Background" is now "Solid
Background" with the same swatch, hex box and picker as the animation
profiles. The comparison views use the same colour. The saved setting keeps
its old name, so existing settings carry over.

**Materials panel no longer pops up.** Switching to Realistic Materials used
to open the materials panel every time. It now opens only from "Open panel"
in 3D View Properties.

**Follow-up: the "nothing ticked" backdrop.** With Real-Time Sky, Solid
Background and the HDR's "Show as background" all off, nothing was drawn
behind the model. The main view showed a pale gradient from the page behind
the canvas, and the comparison views showed black. Now an HDR that isn't
shown as the background falls back to the solid colour too, which is white
unless one has been picked, the same as having no HDR loaded at all.

## 2026-10-03 — Offline video export, camera sync in orthographic, settings menu

**Export video now renders offline.** Exported MP4s often missed the
animation. Export used to record in real time: the timeline moved by the
clock while each frame took as long as it took. At 4096 wide with three
Realistic comparison views, a frame takes far longer than a video frame
lasts, so most of the timeline was never drawn, and a window in the
background stopped drawing altogether. Export now works like Blender's
render: for each frame it sets the date, asks every 3D view to draw right
then, composes the frame, and hands it to the browser's built-in video
encoder (WebCodecs) at its exact timestamp. The small library Mediabunny
writes the MP4/WebM file. The video's length and smoothness no longer depend
on how fast the PC renders. The button shows "Rendering 42%". A test page
confirmed it: 60 frames encoded into an exactly 2.000 s MP4, a moving box
visibly moved across the decoded frames, and it worked in a background tab.
That test also showed this browser's H.264 encoder stops below 7680×2160, so
a very wide side-by-side MP4 is scaled down to the largest size it can
encode instead of quietly becoming a WebM. Browsers without WebCodecs still
use the old real-time recorder. Exports now also use the chosen Solid
Background colour.

**Comparison views follow orthographic zoom.** Two problems. In orthographic,
zoom changes the camera's zoom setting, not its distance, and only position
and target were shared, so the comparison views never zoomed. And the sync
code held on to whichever camera existed when it started, so after switching
to orthographic it kept publishing the old, unmoving perspective camera. Now
it always reads the live camera. Orthographic zoom is shared as the matching
perspective distance and converted back when an orthographic view receives
it.

**Export settings no longer clipped.** The ⚙ menu now sits at page level
under the gear, stays inside the window and scrolls if it's taller than the
space available.

**Follow-up: comparison views go orthographic too.** The comparison views
were always perspective, because only the main view had the code that
switches projection. They now mount the same switcher and take the main
view's Projection setting. An orthographic main view gives orthographic
comparison views at the same zoom (through the zoom sharing added just
before), including the HDR backdrop fix. They also use the main view's
"stable" orbit controls, so switching projection doesn't reset where they
orbit around.

**Follow-up: the real cause, fast export restored, Cancel added.** Maro's
console showed the actual problem: `glRenderbufferStorageMultisample:
Texture total allocation size is too large`, then every draw failing. The
main view is narrow and tall, so boosting it for a 4096-wide export made it
about 4,100 × 5,400 pixels. The effects buffer for that (8 samples, 8 bytes
per pixel) is about 1.4 GB in one piece, which the graphics card refused, so
the main view drew nothing. It reappeared when opening the console shrank it.
That almost certainly explains the original "MP4 missing the animation /
wrong background" too: the main view was empty in the video. The
frame-by-frame rewrite had been a misdiagnosis. WebM exports were fine and
fast, so real-time recording wasn't the problem. Lesson: get the console
evidence before rebuilding something (this was already in memory, and I
skipped it). The boost is now also capped at a 4K frame's worth of pixels.
The fast real-time export is the default again. Frame-by-frame stays as an
opt-in "Render every frame (slower)" setting. A Cancel button stops either
kind of export and discards it.

## 2026-10-03 — Export measured properly; the "ghost shadows" were glass

**Measuring instead of guessing.** I reproduced Maro's export in a separate
tab with his exact settings and timed the drawing directly. All four views
together take about 90 ms a frame at normal size and about 180 ms at export
size, before the export's extra quality. That's about 5 frames a second, so a
real-time 60 fps recording repeats each frame about 12 times (stills, jumps,
missing animation), and the first frames were empty because nothing had
drawn yet at the new size. Fixes:
- Every view now draws on demand right before each recorded frame, in both
  modes, exactly once, at that frame's date.
- Every view draws a few times at the first date before recording starts,
  so no dark opening frames.
- Each view is boosted only as far as its own slot in the video needs. The
  comparison views were being boosted by the main view's factor, computed
  against the full 4096 width.
- A "Draft quality (faster)" option skips the export's extra AO and shadow
  quality.
- The button shows the time left.

**The ghost shadows were glass.** In Realistic mode, glass and transparent
elements live in a separate "glass" layer that copies the main layer's
visibility every frame. In the comparison views that copy was handed
`clonesByOriginal.values()`, which is a one-shot iterator: the first frame
used it up and every frame after copied nothing. So windows and light
fittings stayed faintly visible after the timeline hid them, which looked
like shadows. Toggling Shadows re-rendered the view, created a fresh
iterator and copied once. Found by testing each layer live: turning off
shadow casting didn't remove the marks, hiding the glass layer did, and
1,551 glass instances were out of sync. Lesson: never pass `.values()` /
`.entries()` as a prop to something that loops every frame. Pass the Map.

## 2026-10-03 — Edges follow playback; bulk profiles and faster unlinking

Continued the unfinished Claude Code changes locally. Batched outlines now
follow element visibility in the main and comparison views, including when
scrubbing back before construction. They retain the live animation position
when shown again. Playback also syncs outlines after updating visibility so
a single demanded/exported frame cannot retain the previous date's edges.

The Activity Table now supports Shift-click ranges, Ctrl/Cmd-click additions,
Select visible, and a footer that applies a saved profile (or Default) to all
selected non-summary activities. Existing element-level overrides still win.
Saves use bounded concurrency and one schedule refresh, reporting partial
failures. Checking the backend revealed that even profile-only edits ran a
full CPM recalculation. A narrow save path now skips that unnecessary work
while preserving the live-period and same-project profile checks.

Bulk Activity Link now lists only assignments belonging to the selected
elements, with counts and an Unlink button per activity, plus Unlink all.
Selection lookup handles stale responses and loading/errors; unlinking is
guarded against repeated clicks, uses bounded concurrency, and retains failed
assignments so they can be retried.

Validation: TypeScript and the production build passed; two real-three.js
regression tests covered outline hiding/reappearing, animation transforms,
materialization and removal; four backend unit tests covered profile saves,
clearing, cross-project rejection and baseline protection. A temporary browser
harness using synthetic data passed five interaction checks for range selection,
bulk profiles, assignment counts and unlink actions. No production data was
changed. These changes have not been committed or deployed in this session.


## 2026-10-06 — Resource figures, aligned printouts and row dragging

The resource display work is pushed to `main` through `6771597`. The detailed
current behaviour and limits are recorded in
[Resource display and printing](RESOURCE_DISPLAY_AND_PRINT.md).

**Resource figures need both selection and a shared calculation.** Tracking now
shows any combination of Budgeted, Actuals and Earned Value; Profile has its own
independent selection. Both remember preferences and carry them into print.
Tracking uses the same AC/EV phasing as Profile. Missing figures are blank, with
B/A/EV labels retained when multiple series are shown. Actual recorded zeros
remain visible. Actuals and earned values are read-only; budget-only mode retains
manual levelling.

**Cumulative totals are not period transactions.** Earlier work had shown AC/EV
only in the data-date month despite completed activities carrying older totals.
Opening cumulative values are now estimated over elapsed work dates, while later
recorded changes stay at their reporting dates. Hours/days remain cost-derived
equivalents, and an activity's totals are counted once on its first tracked
assignment. This is not a resource-by-resource actuals ledger. Keep that caveat
visible rather than presenting estimated history as recorded timesheets.

**Consistency includes geometry.** Expanding Tracking to fit B/A/EV made it wider
than Profile. A shared period-width calculation now aligns them at every zoom,
including weeks, on screen and in print. The profile scrollbar also needed its
flex containers constrained with `min-w-0`; otherwise the chart could grow beyond
the viewport instead of scrolling. The two widgets retain independent scrolling.

**Print height is a separate choice from time scale.** Maro explicitly chose to
keep the full timeline across one page's width instead of splitting it into date
sections. Printed rows and the chart now grow vertically relative to timeline
width, with Compact/Comfortable/Spacious/Extra spacious controls in Page Setup.
The calculation compensates for shrink-to-fit; it does not know the actual paper
area and does not guarantee a single vertical page on every printer setting.

**Overallocation is optional presentation.** Each widget has its own saved Show
overallocation toggle, mirrored in print. With it enabled, only demand above the
capacity line is red in Profile; Tracking highlights the overallocated budget
rollup. With it disabled, values remain and red disappears. Actuals/EV are not
coloured red simply because the budget exceeds capacity.

**Drag handles belong beside selection controls.** Direct sibling reordering
worked, but putting the grip before the activity-name block added a separate
line and looked poor. It now sits left of the checkbox. Summary children follow
their parent; dates and hierarchy are preserved. Print dependency connectors
were also moved from a table-wide overlay to row-local pieces, allowing browser
pagination to carry line segments with their bars.

**Validation:** frontend builds passed; 9 backend move tests and 10 resource
phasing/reconciliation tests passed. Maro confirmed dragging and timeline
alignment work. The latest vertical-spacing and overallocation print appearance
still needs visual verification across paper sizes. A successful push is not
confirmation of a successful production deployment.

**Commit trail (all pushed):**

- `f8ff576`: resource table theme and cumulative AC/EV phasing.
- `6ebd76e`: row dragging, excess-only red, profile scrollbar layout.
- `4a69bb2`: drag handle beside checkbox and row-local print connectors.
- `2d59a2e`: Budgeted/Actuals/EV selectors and tracking reconciliation.
- `8afeef6`: blank unavailable resource figures.
- `73337fe`: common Tracking/Profile period widths.
- `6771597`: optional overallocation and taller resource print layout.


## 2026-10-09 — Clash review and scoped external reports

Replaced the clash engine's eager Cartesian pair allocation with a spatial candidate sweep in a cancellable worker. Added closed-solid containment, exact clearance threshold checks, same-element exclusion, model-qualified IFC references and frozen geometry snapshots. Existing ambiguous/missing collection geometry now fails explicitly, preserving prior results.

Added verified run history, resolved/reopened lifecycle, review audit notes, filtered/bulk triage, grouping, focused A/B inspection with saved camera positions, issue creation and sampled timeline dates. Preserved legacy approvals when model qualification is unambiguous. Partial/visible runs cannot resolve unchecked pairs.

Added external reports with selected-only validated geometry, immutable snapshots, random hashed bearer tokens, expiry, revocation and optional comments. Public routes are separate from authenticated project APIs. Email uses configured STARTTLS SMTP; copy-link/email-draft alternatives remain available without service configuration. See `CLASH_REVIEW_AND_SHARING.md` for deployment requirements and explicit geometry limits.


### 2026-10-09 — Clash geometry capture regression

- Replaced IFC materialization during clash reads with non-mutating batch proxies using the exact current instance matrix. Zero-scale matrices can become NaN when decomposed into a regular mesh's rotation/scale; a regression reproduces this and confirms the reader preserves finite world vertices.
- Read all geometry pieces of an IFC element, including already materialized pieces. Capture only referenced triangles within the draw range, compacting unused vertices and ignoring trailing vertices that WebGL does not draw.
- Invalid referenced vertices/indices and invalid world transforms still stop a run with specific diagnostics; they are not silently omitted or marked clash-free.
- Ten geometry tests and TypeScript validation passed. The user's exact AR/ST model run remains to be checked once its source paths are supplied.


### 2026-10-09 — Large clash evidence transport

- Removed the requirement to narrow collections when a run exceeds the inline upload budget. Large runs use the existing R2 direct-upload workflow, with user/test-scoped upload keys and server-side validation before saving results.
- Large run viewports, result lists and external report snapshots also use signed compressed downloads, avoiding the response-size failure after a successful save. External snapshots still include only selected geometry, and download URLs expire after 60 seconds.
- Added regression coverage for a run exceeding 3 MB, reopened evidence fidelity, oversize rejection and bounded decompression. No schema migration is required.


### 2026-10-09 — Visible clash sharing and consistent preview

- Send report now opens a centred dialog rather than expanding below a potentially long result list. Loading, errors, generated links and email controls are visible inside that dialog.
- Clash previews use the main viewport's up axis and background. Saved runs and reports retain those settings; old runs receive current viewport settings when shared. Frame pair resets to the correct up-axis framing.
- Browser fixture verified opening the dialog, generating a mock link and rendering the light-background preview without console errors. Backend regressions cover saved settings and legacy-run sharing defaults.


### 2026-10-09 — Explicit context in shared clash reports

- Added a sender-controlled option to include other saved clash elements as context. Selected results and their notes remain scoped; extra geometry is included only when requested in the sharing dialog.
- Removed the ineffective context checkbox from reports containing only the active pair. The viewer now displays a context element count, frames included context when enabled, and uses clearer ghost shading. Existing report snapshots remain unchanged.
- Regression tests verify selected-only sharing remains the default and optional context never adds unselected result records.


### 2026-10-09 — Clash report print framing

- Print uses a cached image of the latest rendered viewport instead of the live WebGL canvas. Print-layout resizing cannot crop or shift the camera view, and image dimensions preserve its screen aspect ratio with contain scaling.
- The cache updates after rendered frames and ignores print frames. Interactive controls/help are hidden in print, and the preview is kept together on the page.
- Production build and 11 geometry/print regression tests passed. Browser verification confirmed a loaded full-size print image (1440 × 432) with no console errors.


## 2026-10-09 — Rigid equipment controls

Added Equipment Controls to Rigging: internal model-part bindings, hinge/slide
joints, normalized named inputs, shared drivers, response curves and hydraulic
barrel/piston followers. Each control has independent exact-time keys with linear,
smooth or hold interpolation; the Timeline provides seek/drag/delete tracks.
Equipment keys extend the timeline range without requiring schedule activities.
Whole-machine paths/transforms remain independent of internal articulation.

Definitions and keys persist in owner-scoped, optimistic-versioned equipment rigs
(migration e8c395fd0123). JSON presets carry setup without project animation.
Validation rejects cycles, missing references, duplicate drivers and follower
feedback. Rest matrices are reconstructed in model-local space, avoiding corruption
when a schedule has temporarily scaled the equipment root to zero. Evaluation is
absolute, supports reverse scrubbing, and restores imported local transforms on
unbind. Comparison panes mirror internal articulation.

Browser testing caught a datetime-local input commit issue that put a key at the
previous playhead; immediate input handling plus reading the live date ref fixes
that. API testing caught a duplicate-create rollback expiring shared session
objects; insertion now uses a savepoint. See EQUIPMENT_CONTROLS.md for setup,
coordinate conventions, reuse and the distinction from Unreal physics simulation.

### 2026-10-09 — Assemble equipment from separate imports
- Added Rigging assembly picker: selected imports become a persisted GLB without
  merging meshes or changing source parents. World transforms include axis correction.
- Kept original files as hidden backups, with source file IDs embedded in the GLB
  to hide backups after reload. Save errors propagate to the panel.
- Verified rigid pose preservation, controls on assembled parts, invalid transform
  rejection and GLB export/reload metadata; production build passed.


### 2026-10-10 — Visual equipment rigging
- Replaced filename-first setup with viewport part selection, temporary isolate/
  hide, named multi-part moving groups, hierarchy highlighting and parent picking.
- Added pivot translation and axis-aligned pose gizmos; travel endpoints calibrate
  normalized controls. Setup holds other groups at rest and is separate from Animate.
- Joint member lists are validated on client/server and use the same rigid delta;
  duplicate ownership, hierarchy cycles and overlapping nested members are rejected.
- Verified 13 frontend tests, 5 equipment API tests, browser interactions on a
  synthetic model and the production build. Existing rigs remain compatible.


### 2026-10-10 — Reuse transform controls for equipment pivots
- Connected the existing TransformPanel Move/Rotate and Global/Local controls to
  the selected joint pivot, with synchronized position/rotation fields.
- Preserve full pivot orientation and derive the hinge axis; editing does not
  rotate equipment geometry. Hide object transforms/material tools for this target.
- Browser checked Rotate drag, Local orientation, typed rotation and save on the
  synthetic equipment fixture. 14 frontend and 5 API tests passed; build passed.


## 2026-10-10 — Shared edit undo

User asked for Ctrl+Z generally, with group moves and schedule duration as examples,
and explicitly capped history at 10 steps. Added a shared bounded command history,
sidebar controls and keyboard shortcuts. Supported saved field edits are captured
at the API boundary using declared update fields; replay refreshes the current
records and refuses detected newer edits. Local 3D transforms retain numeric poses
for the whole selection and coalesce a drag. Use TransformControls object-change,
not general change events, to avoid replaying group deltas during camera/UI updates;
reset its delta origin when a new drag begins after undo. Equipment drafts use the
same history. Text fields keep native undo. See UNDO.md for operation boundaries.


## 2026-10-10 — P6 snapshot duration display

Melrose MN1020 imports 120 hours correctly, but snapshot import bypasses CPM and left duration_days empty. The activity form then echoed that blank as null hours on save, allowing later CPM to collapse the task and advance successors. Initialise display days during import, derive leaf display days on reads for existing imports, and initialise the editor from authoritative hours using the activity calendar. Preserve imported dates; do not run CPM just to populate a display field. Verified with the original Melrose XML and synthetic import regression. Already overwritten hours require an explicit correction or fresh import, not automatic restoration from stale P6 metadata.

## 2026-10-10 — P6 financial baseline selection and subtotal precision

Melrose explicitly exports an empty CurrentBaselineProjectObjectId: its current project is the EVM reference. Its included historical baseline has different costs (MN1020 4554.198 versus current 4600.20). Do not auto-assign a sole baseline when P6 explicitly leaves assignment empty; retain the fallback only for files omitting that field. Preserve full imported planned costs after master promotion and carry unrounded BAC/forecast fallbacks through WBS totals, rounding only each displayed subtotal. Melrose project BAC/EAC/ETC is 1,054,973.66, not the historical baseline total or a sum of rounded WBS values. Saved baseline data remains available for deliberate assignment. Existing incorrect assignments require unassignment or a fresh import; do not silently undo user baseline choices. Regression covers every Melrose leaf before/after promotion, explicit empty/assigned XML, and Juniper's assigned-baseline fidelity.

The subsequent assigned-baseline screenshot confirms BAC 1,055,038.71 versus EAC/ETC 1,054,973.66. Melrose WBS settings explicitly use ETC = Remaining Cost for Activity; retain that estimate while imported progress and resource plan remain unchanged, instead of falling back to baseline BAC when CPI is undefined. Assigned and unassigned variants are both tested before/after master promotion.


## 2026-10-10 — Reporting layout readability

Milestone labels stacked upward from a vertically centred axis, but container height grew only by one row per collision; upper labels were clipped and the lower half stayed empty. Anchor the axis below all stacked rows, reserve a fixed label gutter on each side, and keep the data-date line above the axis. Browser verification: all 16 labels inside bounds at expanded and 500px compact sizes. KPI cards use available columns and a minimum display height without rewriting saved layouts; remove the schedule bars' negative-margin horizontal overflow. Overview shows data date, baseline state, scope and refresh; unquantified risk exposure has a clear empty state.

## 2026-10-12 — Site Context decimal-degree paste

The coordinate parser accepted plain decimals and full DMS but rejected decimal degrees with a degree symbol and hemisphere, such as 53.2907° N. The panel then silently restored the previous value (blank for a new anchor). Accept decimal-degree hemisphere notation and mixed labelled pairs, retain DMS support, validate axis/ranges/minutes/seconds, and preserve invalid drafts with a visible correction message. Regression tests cover the reported paste, south/west signs, DMS pairs, and invalid input.

## 2026-10-14 — Synchro construction-resource import blocker

STEP syntax correction alone did not resolve Synchro's rejection of Excavation Crew. Isolating the non-geometric construction resources allowed the same clinic geometry and schedule to import successfully. Added an explicit IFC2X3 Synchro compatibility option that retains all assignment payloads on their tasks as properties; standard exports retain native resources. The dialog explains that these are not editable Synchro labour/equipment allocations. Actual exporter output imported successfully in Synchro (75 tasks, 80 links, 3,849 model resources), all 102 assignment payloads matched exactly, 15 IFC tests passed, and the production build passed. Do not equate successful import with full downstream planning fidelity.

## 2026-10-13 — Browser IFC export and long decimal measures

Reproduced the clinic IFC4 export error on IfcCartesianPoint #317674 in the browser worker using the converted architecture and structure sources. Node exports passed, but browser WASM rejected long decimal REAL literals retained as strings in NumberHandle.internalValue, surfacing an unhelpful undefined name error in the binding. Normalize copied REAL measures through their value setter to finite numeric values while preserving generated measure prototypes and reference remapping. Browser export now completes (33,523,904 bytes); 11 integration tests pass, including combined clinic geometry counts and a regression enforcing the browser numeric contract. Original source files are unchanged.
## 2026-10-16 — Green animation default and quiet resource tracking

The built-in animation default now starts at green #22c55e in the viewport,
API defaults and IFC appearance mapping. Existing saved custom profiles retain
their colours, including explicit null. IFC4 defaults map to Construction;
Synchro defaults use the existing typed green CONSTRUCT appearance path.

Resource tracking shades periods with no displayed figures grey and omits
empty B/A/EV labels, on screen and in print. Explicit zero actual/earned values
remain visible; actuals outside the planned activity span are not hidden.
Budget editing remains available within the activity span, including empty
periods. All 17 IFC regression tests passed with both clinic fixtures; render
checks covered empty figures, actual-only values, explicit zero and labels.

## 2026-10-24 — Catch-up: 3D/IFC integration, Kevin path playback and camera regressions

This is a retrospective entry, not evidence that the log was maintained during
each change. The last existing dated entry was 16 October; the file's prior
modification time was 18 October. Recent detailed checks were recorded in outputs/
but were not reconciled here. Keep this log updated with causes, fixes, evidence
and remaining gaps, rather than only producing release notes.

The user reported that new site assets and legacy imports exposed different
selection, transform and material controls, and that viewport IFC selection no
longer exposed assigned materials/transforms. Treat integration as a system-wide
contract: viewport and panel selection must resolve the same object/element and
the same controls. The instruction to leave IFC alone remains an acceptance
constraint. Do not infer that working 3D import controls prove IFC still works.
The historical screenshots establish regressions; do not claim a full-app audit
has passed without running and documenting it.

Kevin import/path work (0.2.30–0.2.32):
- Infer FBX axis and units from source metadata; Kevin is Z-up and centimetres.
  Test actual imported dimensions, not only a synthetic mesh. Previously baked
  incorrect conversions still require reimport.
- Path motion needs a fixed binding origin. Recomputing the anchor from edited
  object position cancels user corrections on the next frame. Keep authored
  rotation/scale and surface offsets independently editable.
- For animated skinned meshes, stale bounds can reject a visible viewport click.
  Resetting bounding spheres every frame fixed picking but caused a major orbit
  regression: Three.js also recomputes null spheres for rendering/sorting.
  Retain render bounds and bypass stale bounds only for precise picking.
- Isolated actual-Kevin orbit measurements improved typical frame intervals from
  about 410ms to 7ms. This is a fixture result, not a full IFC-project FPS promise.
  See outputs/Prosota-0.2.30-Kevin-review.txt, 0.2.31-selection-review.txt and
  0.2.32-orbit-review.txt for scope and tests.

Camera work (0.2.33–0.2.34):
- Construction date and presentation time are different clocks. Holding the
  construction date must not accidentally determine every actor's playback.
  Expose the choice: actor animation follows preview time or construction time.
- A saved Pan must not replace a draft Hold on the preview driver's initial
  frame. Timeline ownership transfers only on an actual clock change.
- Fixed/Hold ignores differing end offsets. Target tracking is explicit:
  fixed, aim, translate with target, or translate and follow turns.
- Persist the target ID and reference transform; evaluate tracking after actor
  transforms. Do not recompute animated vertex bounds on each camera frame.
- Auto-framing sizes are starting points. Adjust framing unlocks normal orbit,
  pan and zoom; capture the composed view without applying alignment twice.
- Reuse TimelinePointInput and timeline FPS for date/seconds/frame conversion.
  Store durations in seconds and endpoints as dates, not ambiguous frame numbers.
- Actual Kevin tests covered curved-path tracking, native wheel zoom, capture of
  custom framing, frame-mode UI, API persistence, construction Hold/Advance,
  fixed-camera playback, reset, and timeline handover. Twelve camera/path unit
  tests and TypeScript passed. Full video encoding and full-app audit were not
  performed for these updates. See outputs/Prosota-0.2.33-camera-review.txt and
  outputs/Prosota-0.2.34-camera-review.txt.

Current work in progress — shape operations and terrain:
Copy-based booleans should preserve source geometry (including IFC), create
ordinary selectable/material-editable/profile-linkable results, and retain an
excavated section when requested. The user additionally requested subdivision,
simplification and local raise/lower deformation for bumps and dips. Implementation
and validation are in progress; this entry does not mark those features complete.


### 2026-10-24 — Shape operations, terrain and equipment-library integration

Implemented copy-based subtraction, union, intersection and excavation (remaining
solid plus separately retained red removed section). Terrain supports subdivision,
local raise/lower with falloff, simplify for a single untextured material and local
preview undo. Results use normal site-asset transforms, materials and activity
links; original inputs remain recoverable. See SHAPE_OPERATIONS.md.

The user's real 77-file backhoe exposed two omissions in the unified import work:
Import 3D rejected multiple model files, and Equipment Controls still enumerated
only the legacy scene collection. Fixed both. Multi-file imports preserve authored
relative positions and named hierarchy; separate scene assemblies now also save
through the asset-library pipeline. Construction equipment can retain a project
library rig template, inherited independently by placed copies, with per-instance
rig overrides. Paths move the parent while rigging poses the children. Equipment
playback uses the actor clock during camera previews. See EQUIPMENT_ASSET_WORKFLOW.md.

Lessons from actual verification:
- Test the removed entry point's dependent workflows, not only import/render.
  A working asset library is incomplete if rigging cannot enumerate its instances.
- Imported hierarchy, rig references, material editing and root/path transforms
  must share the same live object identity. Persist site IDs, not display names.
- Do not recenter each part of an equipment assembly. Centre the finished asset.
- Source IFC IDs are runtime-local; retained-input references use persisted file
  IDs plus element IDs and resolve after restoration.
- Three.js single-material meshes ignore geometry material groups. Converting an
  extrusion to a material array without normalizing groups can hide its side faces.
- Object3D.clone serializes userData. A material cached there becomes plain data,
  not a live Material; copy IFC geometry/material references explicitly before the
  independent snapshot, and validate cached material objects before using them.
- CSG results can contain split edges/T-junctions. Closed-solid validation must
  account for disjoint edge matching so a valid result can be cut again.
- Compare canonical, server-accepted site recipes for undo. Property order and
  server-added defaults must not be mistaken for a user edit.

Verification: geometry/assembly tests; full frontend test suite; TypeScript;
12 backend site-engine tests; desktop excavation/terrain creation, material and
transform controls, native surface picking, undo/redo and reload; IFC viewport
selection/material assignment and IFC-copy source hash; real backhoe import
(77 source files, 83 mesh parts), independent poses, path motion, reusable rig
reload/save, multi-file picker/review and separate-object assembly. Main-module
navigation smoke test passed seven route visits. This is bounded regression
coverage, not an exhaustive audit of every feature or a fully authored mechanical
backhoe rig. Video encoding and complex self-intersecting mesh cases were not
validated in this change.

### 2026-10-24 — Authored loader rig saved and exercised in Sample

Placed the original and a separate rigged copy of the user's 77-part equipment.
The source is an articulated front wheel loader. Saved the copy's six joint groups
and hydraulic/linkage followers in Sample and saved its rig to the Construction
equipment library. Exercised lift, bucket tilt and chassis steering in the desktop
UI. Exercised the wheel control, but did not establish visual wheel-motion accuracy.
Bound the copy to a separate two-point test path (1.4 m/s, about 10.1 seconds),
scrubbed the timeline to verify assembled travel while the original remained still,
then returned time to zero. Reopening Rigging restored the saved definition.
This was panel reload verification, not a full application restart test.

Two authoring failures required correction: exported nested rig-root metadata made
the app's node paths differ from the outer import wrapper, and a 101-sample linkage
response exceeded the backend's 100-sample limit. Remap against the actual selected
rig root, convert root-space pivots/attachments, and validate the final JSON with
the backend Definition schema before importing. The saved preset has 51 samples;
the reproducible remapping script now caps generated responses at 100.

Remaining limitation: wheel rotation is manual/keyframed; the rig does not yet
derive wheel rotation from path distance. Do not describe path travel alone as
automatic locomotion synchronization. Source textures were absent, so the white
source appearance remains. Local authored equipment files are not public releases.

### 2026-10-24 — Teach Poe the verified equipment workflow

Added equipment assembly, rig authoring, preview versus saved pose/keyframes, library
templates, path binding and camera-clock guidance to Poe's runtime system prompt.
Included the actual nested-root and response-sample save failures and the requirement
to preserve an original. Explicitly distinguishes manual rig wheels from embedded-clip
path synchronization. Poe currently lacks equipment inspection and rig proposal tools:
this teaches guidance/troubleshooting, not autonomous geometry editing. It must not
claim to have rigged, saved or tested a machine using its existing read-only IFC tools.
This source change needs deployment/repackaging before running installations receive it.

### 2026-10-24 — Rig settings are not a portable assembly recipe

User exported the authored loader's preset and imported it onto the untouched original.
It failed because Front_chassis and the other authored groups exist only in the modified
GLB. The JSON stores node references, not group construction or original-part mappings.
Our previous verification covered placed copies of the rigged asset, not transferring
the definition to the ungrouped source. Those are different compatibility claims.
Changed the panel to validate against the selected model before changing the draft,
reject incompatible imports atomically, and describe export as rig settings. Reuse of
the complete machine uses its saved library asset. General transfer onto an ungrouped
source remains unimplemented and requires a persistent assembly/part mapping; do not
claim the validation fix implements that transfer. Existing invalid drafts can be
discarded. This change still needs desktop packaging/deployment.

### 2026-10-24 — Poe equipment tools and explicit key persistence

Added viewer-local inspect_equipment and draft_equipment_rig. Inspection reads
actual named part paths, current root-local transforms/bounds and saved definitions.
Drafting requires prior inspection of the same live root, rejects animated or
ambiguous models, validates node references, preserves existing record/version,
and stages a review in Rigging without server writes or posing geometry. The user
saves the proposal through the normal versioned equipment API. Existing drafts
are protected. Tool schemas derive from backend Definition, and frontend response
sample limits now match its maximum of 100. No IFC handlers were changed.

The reported disappearing keys exposed that Key only changed an in-memory draft;
closing the panel cleared that draft. Key & save now persists the complete rig and
key through the existing save API. Closing Rigging is blocked while editing/saving,
and refresh warns about unsaved changes. Other edits still require explicit save.
This resolves the identified unsaved-key path; it does not establish that every
reported animation loss had that cause.

Validation: TypeScript; 23 frontend equipment/Poe/IFC regression tests, including
geometry non-mutation, staged-only edits, stale/invalid model rejection and
serialized-keyframe runtime recreation. Six backend tool-schema/equipment API
tests passed on a disposable PostgreSQL cluster (default test database access
failed first). No live Poe model conversation or packaged desktop close/refresh
test has been performed for these changes. Deployment/desktop packaging remains.

### 2026-10-24 — Lightweight grass and architectural moquette

User preferred a carpet/felt architectural turf appearance and explicitly raised
orbiting performance concerns about individual grass blades. Added Architectural
turf / moquette as an appended material class (15; existing IDs unchanged), with
muted sage colour, shallow fibre bump and high roughness. Natural grass retains
patch/dry variation with softer short-fibre shading. Both use the existing material
mapping, colour override, scale and direction controls and cached texture atlas.
No blades, shell layers, new scene meshes, wind animation or continuous frame loop.
One additional 256-square RGBA atlas layer is about 256 KiB before mipmaps.

Verification: synthetic WebGL render of both finishes on gently deformed surfaces
compiled without shader errors and used two draw calls for two meshes (8100 total
triangles from the test surfaces, none added by the material). Visually inspected
outputs/turf-preview.png. Eleven material tests pass, including new class/layer,
serialization, legacy indices and existing IFC batching. This is not a full-scene
FPS measurement, video-export test or installed desktop validation. Packaging is
still needed before the user can select this finish in the running desktop app.

### 2026-10-24 — Remove terrain editor; turf variants and split-shell repair

Removed the Terrain operation and its subdivision/brush/simplify controls from
Shape Operations at the user's request. Boolean operations remain; saved assets
are not deleted. Added mown lawn, dry grass and green-roof material variants beside
rough grass and moquette. All are static baked surface shading without blades or
wind animation. The labeled synthetic preview is outputs/turf-preview.png.

User reported closed-solid errors joining exported excavation results. Reproduced
the material-split shell case: glTF can separate faces by material, making each
primitive open even though their combined shell is closed. Boolean collection now
validates combined primitives when individual validation fails, preserving material
groups. Truly open shells still fail. This does not prove every problematic asset
is repaired; the user's exact scene has not been retested. Twelve targeted tests
and TypeScript passed. Preview shaders rendered without errors. Not yet packaged.

### 2026-10-24 — Refine moquette toward the approved visual target

Replaced soft noise-only moquette with baked short curved fibre relief, randomized
within periodic cells, muted olive/sage colour and a small grazing-angle diffuse
lift. Added checkered moquette (class 19), sharing the same atlas layer. Checks
are shader colour modulation with derivative filtering, not seams or geometry;
default check width is 0.75 m and follows the existing scale/direction controls.
No blades or continuous animation. Updated shader cache version for both ordinary
and batched materials. Synthetic in-engine preview compiled and was visually
reviewed; four draw calls include two label sprites and two surfaces. Material
regressions pass. It remains visibly simpler than the AI concept, with no claim
of equivalent photorealism or full-scene performance. Desktop packaging remains.

### 2026-10-24 — More variation in moquette

User found the engine result too uniform. Added intermediate tuft relief, subtle
olive/sage colour differences, broad static spatial variation across fibre tiles,
and varying checker contrast. Reduced the first pass's excessive mottling after
visual review. Synthetic renderer remains four draw calls (two surfaces plus two
labels), with unchanged geometry; shader arithmetic increases slightly, so this
does not imply zero GPU cost. Six material regression tests passed and shaders
compiled in the synthetic preview. The running desktop has not been updated yet.

### 2026-10-24 — Profile visual guidance review

User likes the camera preset diagrams and wants equivalent guidance for animation
profiles. Reviewed the library/editor: flat names, no preview, frames-only duration
input and mixed concerns make configuration hard to understand. Also found Grow
presets lack a corresponding editable movement choice/axis condition. Recorded
the proposed cards, evaluator-backed preview, timing/assignment explanations and
other suitable tools in ANIMATION_PROFILE_UX_REVIEW.md. This is a design review,
not a profile engine or IFC assignment change in 0.2.36.

### 2026-10-24 — Desktop 0.2.36 applied

Built and installed 0.2.36 after the user approved restarting Prosota. Includes
the moquette/checkered turf and grass variants, terrain-tool removal, material-
split boolean shell handling, rig save/import safeguards and Poe inspection/
draft tooling described above. Installed executable version verified as 0.2.36;
desktop opened and the Shape and Grass Tut project was selected successfully.
TypeScript, 16 focused frontend tests and four desktop settings/Power BI tests
passed. Packaged isolated backend smoke passed including IFC conversion,
backup/reopen, assets, site recipes and paths. Its old fence fixture needed an
explicit straight curve mode to match its recipe; no application validation was
relaxed. AO/shadow turf preview was a synthetic renderer test, not a measured
large-scene performance benchmark. User's own grass scene awaits visual testing.


### 2026-10-24 — Visual animation profiles

Implemented visual recipe cards, search/family filters and a production-evaluator
SVG preview with scrub/play, easing curve and stagger example. Restored Grow in
the editor and grouped settings. Corrected the misleading frames label: the
legacy field is evaluated as days. Days/seconds/frames entry now converts using
the current timeline speed/FPS without altering the stored clock semantics.
Found bounce/twist flags unused by current playback; preserve them, explain the
limitation and expose functioning easing/Spiral choices rather than fake controls.
No IFC selection, assignment or animation evaluator changes. TypeScript and
conversion/evaluator tests pass; isolated rendered UI verifies cards, Grow, unit
switching and save preservation. Visually reviewed library/editor screenshots.

Desktop 0.2.37 installed successfully (installer exit 0, installed executable version verified). Activity-profile assignment regressions also pass; backend and IFC playback code unchanged by this update.


### 2026-10-25 — Explicit reveal versus removal

User reversed Grow opacity to make red removal; geometry still grew while fading.
Added optional grow_mode (reveal/remove, null for unchanged legacy behaviour) to
frontend config and backend validation. Explicit modes use chronological trigger
progress after stagger, independently from opacity; fully clipped solids become
invisible so no coplanar end face remains. Choosing an explicit mode sets both
opacity values to 1 with clear UI guidance. Added red Remove X/Y/Z recipes.
Existing recipes are not automatically rewritten. Preview and viewport share the
same evaluator; no changes to IFC source geometry or assignment logic.
Tests cover all triggers/stagger positions, legacy behaviour, before/during/after
colours and clipping, reverse scrub/unlink and save/reload. Backend round-trip
passed in an isolated database; rendered editor check verifies Remove saves with
opaque geometry. Desktop 0.2.38 packaging in progress.

Packaged smoke also passed, including explicit grow_mode preservation, IFC
conversion and backup/reopen. Video capture uses the viewport renderer; a full
user-scene video export was not performed. Installation authorized after the user
confirmed Prosota was saved and closed.

Desktop 0.2.38 installed successfully; installer exit 0 and installed executable version 0.2.38 verified.

## 2026-10-25 — Zelena Park reference scene
Created and saved a new Prosota project from the user's park reference using a self-contained generated GLB and Poly Haven vegetation. Source, preview and provenance: outputs/zelena-park/README.md. Import material review rejects extensionsRequired, including EXT_mesh_gpu_instancing; export ordinary nodes sharing geometry for compatibility. Verified placement visually; user started reviewing before a refresh check. This task changed scene artifacts only, not IFC or app behavior. Native path recipes are not preserved in this imported scene.

## 2026-10-25 — Original PPE worker modelling and walk study
User explicitly authorised Blender for an original reference-inspired worker and walk. Created outputs/ppe-worker/PPE-Worker-Walk.glb and editable .blend: stylised orange vest / navy clothing / yellow helmet, 16-bone skin, 17,116 triangles, one-second in-place walk intended for 1 m/s path travel. No purchased Reallusion data used. Export was re-imported into Blender; verified actual vertex deformation, finite coordinates and exact loop closure, then rendered the delivered GLB's 30-frame preview. Prosota runtime playback is not yet tested; do not describe this as verified inside Prosota. Full details: outputs/ppe-worker/README.md.
Procedural rig lesson: when assigning parent/child pose matrices in sequence, update the view layer after each assignment; stale parent transforms caused detached extremities and a non-closing loop in the initial draft. Corrected and rechecked the final export. Use Blender --factory-startup for batch asset work to avoid user add-ons interfering with background execution.

## 2026-10-25 — Release parity check and provider setup links
Production branch checked remotely: main remains d2abb32 (24 October). Live www.prosota.com returns HTTP 200; its index-BUbRiMyu.js bundle still advertises desktop-v0.2.35. Local desktop manifest/package is 0.2.40, with newer uncommitted profile/material/rigging changes. Do not tell testers web and desktop are at parity.
Added official provider key links beside Desktop Settings fields for OpenAI, Claude, Maps and Gemini, plus Maps credentials/setup links in Site Context. Electron previously denied these popups: added a narrow exact-URL allowlist opening in the system browser, with module included in packaging. Five targeted settings/link tests pass; main-process syntax and frontend TypeScript pass. These source changes are not yet packaged, installed or deployed.

## 2026-10-25 — Isolated Planner release channels
Stable remains www.prosota.com; Preview uses preview.prosota.com and the preview Git branch. Separate Neon schema-only branch and private R2 bucket are configured; Production database/bucket credentials no longer apply to new Preview deployments. Preview R2 token is bucket-limited, saved only in Vercel Preview after explicit approval. Auth0 Preview callback/logout/origin entries are saved. Initial Preview build is Ready at 47d0d69; Namecheap DNS and live sign-in/upload verification remain pending. Do not advertise parity or working Preview links until these pass. Both 0.2.41 installers are packaged with clean source manifests; publication is in progress. Full checks: backend 1107 passed, frontend 199 passed, desktop config 11 passed, packaged backend smoke and responsive release-page checks passed. Deployment setup/status is maintained in WEB_RELEASE_AND_EMAIL.md; never put cloud secrets in logs or docs.

## 2026-10-25 — Live Planner channels and asset restore correction
Namecheap Preview CNAME is saved; HTTPS, Google sign-in, isolated project creation,
synthetic OBJ import, scene save and full refresh/download/render now pass.
Stable login and existing project/dashboard checks passed. Stable/Preview 0.2.41
installers are public on GitHub with verified hashes; both are unsigned.
A fresh upload rendering from the in-memory cache is not a storage restore test:
the real reload exposed an authenticated cross-origin redirect failure. Site
assets now obtain an owner-checked signed URL as JSON and download with a separate
client without the app bearer token. Legacy redirects remain supported. Four
isolated database regression tests and the web build pass; Preview deployment
9c4fee9 successfully restores the cube. Keep bucket origins exact and storage
private instead of broadening CORS to work around redirects. Preview AI scope
approval and Gmail delivery remain outstanding. See WEB_RELEASE_AND_EMAIL.md.

## 2026-10-25 — Owner-only Preview workflow clarification
The owner clarified Preview is for his ongoing development/testing, while www
hosts reviewed Stable web/desktop releases. Removed public Preview invitations
from the homepage. Future work goes to preview, with main/Stable promotion only
on explicit owner approval, not automatically after tests. The initial baseline
had already been published to both branches; this clarification supersedes the
earlier public early-access interpretation. Existing public GitHub Preview
installers are unchanged; do not claim they are private. No AI keys were shared.

## 2026-10-25 — Stable Web launch button
The Stable Web CTA linked to the homepage itself, so signed-out visitors never entered sign-in. Wired the Stable homepage CTA to the existing HomePage onSignIn callback; Preview still links to the Stable origin. Added a click assertion to the rendered release-page check. Visual/link-only checks missed this: primary actions need behavioral checks. This is a targeted repair of the published Stable page, not promotion of unrelated Preview work.

## 2026-10-25 — Worker F-0014 opacity-mask correction
The initial diagnosis blaming the source UV/texture pairing was wrong. The comparison imported in Blender but exported glTF and rendered in Three.js; it was not an independent Blender render. A direct render of the user's saved Construction Worker.blend confirms the face is correct. The faulty GLB used alpha blending, which GLTFLoader loads with depthWrite=false: inner mouth/eye surfaces overwrote the face. Earlier cutout probes changed transparent/alphaTest without restoring depthWrite, invalidating that attempted exclusion.

The importer now classifies predominantly binary separate-opacity atlases and exports them as MASK with depth writing. Broad translucent maps, scalar opacity and physical transmission remain blended. The original FBX now renders an intact face through conversion and GLB reload, without editing the source asset. Regression tests cover character masks and translucent material preservation. Existing converted assets need reimport after this importer update; no Stable release has been changed. The short TempMotion pose clip is a separate rest-pose/display issue and has not been changed here. Diagnostic files remain local under outputs/worker-probe.

## 2026-10-25 — Initial FBX pose and separate motion import
FBX conversion now samples the first exported animation frame into the static node transforms regardless of Include animation clips. Excluding clips retains the exported pose rather than reverting to bind pose. Original bone-local transforms are retained as GLB extras before posing, so later motion compatibility checks do not compare against a posed skeleton. Unweighted bones can reload as glTF scene groups; the retained metadata preserves their identity.

Site Tools > selected asset > Asset animation now exposes Import motion FBX even for assets without clips. It validates compatible bone names, hierarchy, rest orientation/scale and translation units/proportions; ignores only constant non-bone transform tracks; rejects unsupported animated non-bone tracks and incompatible rigs rather than guessing a retarget. Motion is saved as a new GLB asset version with the original geometry/materials and existing clips. Applying updates only the selected site's asset/clip/play state, retaining placement, dimensions and path. The original asset remains available; scene save uses the existing undo/save mechanism. This is compatible-skeleton transfer, not arbitrary cross-rig retargeting. Older imports may require reimport to preserve unweighted-bone metadata.

Verified the actual Worker F-0014 FBX without clips: arms-down pose, intact face, no animations. Transferred Worker F-0014 welding animation.fbx onto the original worker; GLB reload retains the original pose clip plus an 11-second welding clip (303 tracks). Inspected reloaded motion at 2 and 7 seconds. Synthetic tests cover first-frame persistence, glTF group joints, source immutability, incompatible bones/rest poses, and rejection of moving non-bone objects. Local implementation only; no Stable promotion or desktop installation performed.

## 2026-10-25 — Preview mini-push includes desktop
The owner clarified that a Preview "mini push" means rebuilding and supplying the Preview Windows installer as well as pushing Preview Web. Do not stop at the Git push or reuse an older installer. Preview 0.2.42-preview.1 packages the character opacity/pose and separate FBX motion work. Preview homepage is now channel-aware with its own sign-in action and version; Stable remains 0.2.41. Build and publish Preview only; do not promote main without approval.

## 2026-10-25 — Installer-first development delivery
Owner clarified routine development updates should deliver the updated Preview installer directly; do not delay delivery for web publication. "Push to main" or "fully push" explicitly requests the complete Stable update on prosota.com, including web and desktop download. Preview 0.2.42-preview.1 was built from clean dff93a7, packaged metadata checked, and published as a GitHub prerelease. Main remains cbf544b.

## 2026-10-25 — Packaged motion import download failure
Preview.1 bundled a rebuilt UI but reused an older frozen backend. That backend ignores the new site-assets download?direct=true JSON contract and redirects to binary GLB data. The UI read download_url as undefined, downloaded the SPA homepage, then GLTFLoader reported Unexpected token '<'. Reproduced against the actual packaged executable with a disposable database; the direct-contract assertion failed before the rebuild. Fresh import cache had masked the same restore-path incompatibility.

Rebuild UI and backend together for Preview.2. Shared downloadSiteAssetBytes now validates the signed-URL response and GLB bytes before motion parsing or asset restore; legacy binary/HTML responses fail with an actionable service-version error instead of fetching the homepage. Package-channel now checks a backend source fingerprint produced by the full build and refuses stale runtimes. Added a packaged direct-download assertion and an opt-in renderer test that uploads each actual worker FBX with clips excluded, downloads through the desktop service, adds welding motion, saves a new asset, downloads it again, and confirms animation advances after reload. No Stable changes or web publication requested.

Preview.2 verification: both actual Worker F-0014 FBXs pass the packaged renderer upload/download/motion/save/reload workflow, each retaining the 11-second, 303-track welding clip and changing joint rotations between seconds 2 and 7. The test reuses its disposable project and removes its library entries to respect trial limits and avoid contaminating later smoke assertions. Installer delivered locally; Stable remains unchanged.

## 2026-10-26 — Disk cleanup, retain project data
Owner changed request from relocation to deleting unnecessary files. Stopped the upload copy before any originals were removed; removed the incomplete D: copy. Deleted disposable desktop/.test-data databases, generated desktop/build and release win-unpacked folders, and 68 obsolete installer/blockmap files. Retained Stable 0.2.41 and Preview 0.2.42-preview.2 installers, runtime dependencies, all original backend/uploads, and live desktop project data. Recovered about 24.33 GiB; C: free space measured 79.84 GiB afterward. No folder relocation remains in effect.

## 2026-10-26 — Upload storage moved to requested D: location
Owner explicitly requested moving the 82 GB uploads to D:\BIM Assets\Prosota. Copied backend/uploads into D:\BIM Assets\Prosota\uploads and verified all 1,995 files by SHA256 before removing the original C: copies. backend/uploads is now a Windows directory junction to that destination, preserving existing application paths. Final checks: 81.80 GiB accessible via the junction; C: free space 161.64 GiB. Live desktop AppData projects were not moved. Keep the D: destination available; do not delete it as a duplicate of the junction.

## 2026-10-26 — IFC-only data panel and full 0.2.42 promotion
Owner requested removing the obsolete 3D Data tab, using 3D Site tools for imported assets, and fully pushing the release. DataPanel now always displays IFC structure/properties with its existing activity links and profile controls. Removed unused tab state and mesh-only panel wiring; renamed the Site Tools toolbar, dock and related help to 3D Site tools. Version 0.2.42 promotes the verified character pose/material and separate-motion import fixes alongside this UI change. Publish channel-specific Stable and Preview installers before updating main/preview website links. Live desktop project data and relocated uploads are not part of the release.


## 2026-10-26 — Reviewed IFC revision synchronisation
Owner requested architect-revision comparison without rebuilding project assignments. Reload / Sync IFC now opens from any saved IFC, with the original unloaded-element restore picker retained. Revision uploads are frozen to a private immutable source before review. Comparison uses element GlobalIds and semantic geometry, placement, properties, type/material, appearance, container/opening/assembly signatures. Changes remain pending until explicitly accepted/rejected; rejection requires rationale. Draft decisions and applied review history persist. The reviewer gets actual geometry overlays (current orange, proposed green), activity/resource/cost impact counts, and an illustrated standalone HTML report for sharing or printing.

Modified elements can retain or remove their element-to-activity links. Accepted removals remove those links and obsolete element keyframes, slices, path bindings, section boxes and collection membership; shared activities and their resource/cost records are never deleted. Accepted source changes reset local element placement overrides while retaining the whole-model transform. Rejecting a change retains its original product. Selective merges validate the resulting semantic snapshots and refuse unsafe shared-context/hierarchy combinations; complete acceptance retains the complete architect export. Same-schema, same-length-unit and stable coordinate-reference exports are required; regenerated/nonmatching or duplicate GlobalIds fail closed. Worker input limit is 128 MB expanded. Review export records unavailable geometry explicitly rather than substituting an invented image.

Model download cache now keys on source version, and applying a revision invalidates only that model's derived IFC4 conversion. Concurrent stale reviews and changed assignment inventories are rejected. Live BOQ lines are marked for quantity review; historical frozen BOQs are retained. Added editable Area (m²) to BOQ and print, plus measurement proposals from current IFC quantities. Missing or inconsistent quantities require manual review; accepting measurements does not change rates. No bounding-box area is invented. Cost-line undo includes area/review state.

Validation: isolated database integration tests for ownership, upload immutability, stale reviews, keep/remove linkage safety and BOQ state; pure IFC tests include selective acceptance, geometry, units, GlobalIds, explicit area units/zero values and retained styles/contexts. Hidden Electron test covers preview, mandatory rejection rationale, draft persistence, illustrated export and apply state. Preview installer 0.2.43-preview.1 is the delivery target; no Stable/web promotion requested for this work.

Final checks: 21 targeted backend tests passed; frontend 210 passed / 2 skipped; desktop 11 passed. Packaged backend smoke passed IFC2X3 revision compare/geometry/apply/history/content-version and IFC4 cache invalidation, alongside backup/restore and existing asset workflows. Hidden Electron review/report test passed with final built CSS. TypeScript check passed.

## 2026-10-26 — Isolated live context and independent editable reconstruction

The user wants the Kylemore industrial site reconstructed in good-quality 3D,
with types/materials separated and cars omitted. Keep Google live-tile isolation
separate from an offline editable model. Added saved camera-frame isolation and
convex-zone keep/remove, plus an independent OpenStreetMap reconstruction flow
inside Site Context and the existing native Site Scene save/undo system.

The 850 × 670 m study has 902 editable source/derived features. Preserve exact
mapped footprints and holes; distinguish mapped heights/floors from estimates.
Roof bays, skylights, windows, parking detail and woodland tree placement are
presentation estimates. The downloaded source ends before the southern fringe;
main Overpass requests failed and the explicitly approved mirror timed out.
Display the coverage note rather than filling missing site geometry from Google
screenshots. See docs/SITE_RECONSTRUCTION.md for sources, limits and use.

Use material batching and instanced context trees. The first full-tree approach
was 12.6 million triangles; the optimized CC0 multi-view tree study is about
320,550 triangles / 46 material draws before extra render passes. This is not an
FPS guarantee. Keep materials and geometry disposal tied to the generated root,
not to callback identity, and do not remount a whole neighbourhood on selection.

Validation so far: 26 backend tests plus 5 subtests; native geometry/camera crop
checks; actual React panel in a hidden Electron window verifies edit, failed-save
retention, save, refresh, cancellation and stale-project responses. Check actual
rendered triangles, not merely the presence of a canvas. Hidden on-screen
capture can return an old compositor frame: use offscreen rendering for UI tests.
Preview 0.2.43-preview.2 packaging and frozen-backend verification are pending.

Final checks for this Preview: TypeScript passed; frontend suite 214 passed / 2
skipped; desktop suite 11 passed. Packaged-backend smoke passed, including the
new geographic service's bundled Shapely import, saved editable study and six
isolation planes, served vegetation GLB, and a backup/restore into a fresh local
cluster. The prior IFC revision worker also remains green in that packaged test.
The final native panel fixture renders 320,550 triangles in 46 draws and passes
edit/save/remount plus stale-project cancellation. Initial direct pytest invocation
hit the normal database fixture instead of the disposable helper; rerunning with
the isolated helper passed. A smoke fixture initially omitted required native
item fields; the corrected fixture passed without changing the API contract.

Delivered local Preview installer: 0.2.43-preview.2. Installer checksum and bundled
vegetation match verified; backend source fingerprint current. Sample files and
interactive engine preview are in outputs/kylemore-reconstruction. No Stable
website deployment or automatic installation was performed for this task.

## 2026-10-26 — Reconstruction editing, replacement and safe regeneration

The owner wants the combined reconstruction to remain a useful editing recipe,
including after full regeneration. Preserve feature identities through rendering,
saving and export rather than collapsing the model into one selectable material.
The saved inspector now supports category/feature selection, individual building
walls and roofs, numeric footprint editing, library replacements and GLB refinement.
Buildings use closed roof/wall/bottom shells; renderer batches retain feature ranges.
Native context trees remain instanced. The revised full study measures 286,808
triangles / 46 material draws before shadows/postprocessing.

Replacement is a single undoable scene command. One object, one generated instance
or matching project instances can be replaced; locks are respected. Imported-asset
matching also crosses standalone and reconstruction instances. Never transfer old
animation, path motion, bone pivots or equipment rigs to an arbitrary new asset.
Keep old rig records disabled for undo, and allow a newly authored rig to replace
them explicitly. Imported replacement material slots are scoped to that asset;
unrelated replacements must not inherit coincidentally numbered material slots.

Regeneration defaults to preserving materials, geometry and replacements, with
per-category checkboxes and a feature checklist. It produces a reviewable draft.
Missing selected IDs are retained and reported. Ring indices are not persistent
face identities: match unchanged wall endpoints when refreshing source geometry.
When face matching is uncertain, retain the previous geometry and flag it rather
than losing the user's material or applying it to the wrong wall. Saved boolean
results remain separate assets; hidden source features remain hidden.

Use top-down orthographic plan for camera-defined reconstruction bounds. Convert
through the site rotation/scale/offset and support both up axes. GLB exports split
batches into named type/feature/surface groups. Individual feature export uses a
base anchor so a refined GLB returns to the same place. This release exports static
GLB; full animated scene/IFC inclusion and FBX remain follow-on scope.

Verification: frontend 222 passed / 2 skipped, desktop 11 passed, TypeScript clean;
20 targeted backend tests plus 5 subtests passed in the disposable database helper.
Closed-shell tests cut all roof variants with and without courtyard holes. Hidden
Electron checks cover wall tint, save/remount, individual imported-tree replacement,
preservation and structured GLB reload with zero measured anchor drift. A final
frozen-backend smoke check additionally passed material-slot and replacement
persistence through backup/restore, plus the existing IFC revision workflows.
Runtime assembly initially overlapped that smoke process and encountered a locked
PostgreSQL DLL; after the test exited, the remaining DLL/licence copies completed
and the backend fingerprint verified. Keep build and smoke steps sequential.

Delivered local Preview 0.2.43-preview.3 installer. Packaged version/channel and
editing controls verified. SHA256:
`072373A57C33304CC64B3AD306D3BE1E3739AEB6312F3340E9541ADBB759AF76`.
No installation or Stable/web deployment performed.

## 2026-10-26 — Restore hidden isolated tiles without losing the frame

Owner reported no restore button beside Hide live tiles, and loss of the region
when showing tiles again. The reconstruction section now has a persistent toggle:
Hide isolated tiles / Show isolated tiles. The top checkbox identifies saved
isolation too. Rename the destructive Show all tiles action to Clear isolation /
show all, and explain that visibility retains the saved frame. Saving a
reconstruction may hide live tiles but does not remove its region.

The full-row Site Context save was also vulnerable to overlapping capture and
visibility actions: a later request could contain the previous frame. Serialize
patches and merge against the last successful response, with project-switch guards.
Failed requests do not poison the queue. No schema or backend runtime change.

Validation: TypeScript passed; three focused frontend tests cover overlapping
capture/hide/show, failure/project changes, and clipping restored/streamed meshes.
Three isolated backend integration tests passed, including visibility toggles and
reload retaining six planes. Hidden Electron checks exercise the actual panel's
toggle, reopen, top checkbox and explicit reset. Preview 0.2.43-preview.4 is the
installer delivery; Stable/web deployment is not part of this fix.

Before delivery, the owner requested removing the dedicated Return refined GLB
file control. Removed its import handler and changed the help to normal Asset
library import followed by optional Replace object / instances. Export and normal
replacement remain available. Included in the same Preview.4 installer.

## 2026-10-27 — Rig-driven soil scoop, carry and pour

Owner paused the requested full push to focus on an excavation cycle: remove soil
from a pile, carry it visibly in the equipment bucket and pour it when tipped.
Implemented an optional project-rig soil recipe, bucket volume/opening calibration,
source pile placement, capacity/tilt/pour settings and timeline date/seconds/frame
inputs. Keys and soil setup save together. Presets/library rigs exclude placement-
specific soil settings, preventing new machine instances duplicating a work pile.

Fixed-step evaluation samples the same rigid-part keys and site path transforms.
It tracks source, bucket, in-air and deposited volumes independently of seek order;
terrain snapshots are shared when unchanged. Rendering uses two small height fields,
one contained load and at most 96 instanced clods. Testing the real backhoe exposed
load protrusion from rectangular calibration: fit bounds in the opening frame and
constrain visible contents to a shrunken convex envelope of the bucket. Auto fit
remains approximate and the guide is intended for manual cavity calibration.

Validation so far: 19 soil/rig unit tests, 7 isolated backend rig/Poe tests, TypeScript,
hidden Electron rig playback + save/widget-close/remount checks, and a rendered
cycle with the prepared backhoe (1 m³ loaded and deposited). Instructions and limits
are in docs/SOIL_SIMULATION.md: independent piles, flat receiving ground, no truck
collision or arbitrary root keyframe sampling; procedural soil is in video capture,
not animated GLB/IFC export. Stable/web publishing remains held for this addition.

Delivery: local Preview 0.2.43-preview.5 (282,576,315 bytes). Final checks also
passed path-relative deposition in the actual Rigging/playback component, 11
desktop support tests and the packaged-backend smoke suite. Verified packaged
version/channel, soil UI/runtime strings, settings files and backend source
fingerprint. SHA256:
`B7E0FA1E94BF949AAA1A6C505B718D1C756B18AB5ED88C2F7B68D4983A720FC1`.
No automatic installation or web/Stable publication performed.

## 2026-10-27 — Loader preset on the original 77-part assembly

The owner imported `Wheel_loader_-_articulated_rig-equipment.json` onto a freshly
assembled `Equipment.glb`. Live Preview.5 correctly refused `/1:Front_chassis`:
the preset came from the separately grouped loader, while this asset retains the
77 original import roots (83 render meshes). The old preset contains no grouping
recipe, so it cannot reconstruct those missing groups. An error about a missing
path alone is not proof of missing geometry: check the actual GLB first.

Matched every original mesh to the prepared loader by geometry signature, names
for identical mirrored parts, and a common rest-space transform. Authored a new
`outputs/backhoe-authoring/Equipment-77-parts-rig.json` using existing joint members
instead of editing the model hierarchy. Cylinders' constituent parts and the
bucket linkage use single-part followers (empty piston), removing the need for
synthetic endpoint geometry. Existing two-part cylinders continue to work.

Preset import now recognises one unchanged parts hierarchy inside import wrappers
and transforms pivots/axes/slide distances accordingly. It rejects ambiguity,
missing groups and nonuniform/sheared/mirrored wrappers; it does not guess arbitrary
part names or invent missing groups. Import opens Animate and explicitly explains
rest values, absent keys and saving. The new preset is calibrated to this original
assembly, not arbitrary loader models. Original model and supplied JSON are intact.

Validation: 22 rig/soil unit tests, TypeScript, 8 isolated backend rig/Poe tests.
The real imported assembly matches all 83 prepared-loader mesh transforms over 23
separate/combined poses (maximum matrix error 1.26e-9). A hidden Electron review
also exercises the actual panel: old preset rejected without replacing the draft,
new preset imported, controls shown, Save rig & keys and panel remount retain the
rig. Packaged-backend smoke (including original-part members, single links and
keys), all 11 desktop support tests, packaged UI/version and backend fingerprint
checks also pass. The first loopback test needed escalation after sandbox EACCES;
it passed with local networking allowed. No user workspace was changed by tests.

Delivered local `Prosota-Planner-Preview-0.2.43-preview.6-Setup.exe` (282,577,753
bytes) together with the replacement JSON and a short README. SHA256:
`56A6D8584BAACB356ECBFB630F36EF3FAE1822338B4E866BEFA2D2F3C6105FE0`.
Not automatically installed; Stable/web publication remains held.


## 2026-10-27 — Make one soil cycle practical to author

The owner could scoop soil but found one pickup/carry/pour cycle too complicated.
Site objects had one constant-speed binding, so a second binding replaced the
first. Switching to Paths also unmounted EquipmentPanel, clearing unsaved soil
settings and selection. Reopening Setup could override keyed poses with rest poses.

Rigging now stays mounted across dock tab switches. Hidden Setup releases its
visual overrides; saved and valid draft rigs keep playing. Drafts still require
saving before refresh/close. Asset selection no longer remounts its model hierarchy.
Moving a dirty Rigging panel between docks is guarded because that does remount it.

Added dated route progress keys to the existing binding: repeated percentages
pause, decreasing percentages reverse, and clip phase follows distance. Viewport
movement and soil baking share the sampler. Timeline ranges/tracks include the
last route key. The route editor uses Date/Seconds/Frames and offers a pause action;
manual retiming does not silently move unrelated rig keys or soil settings.

Added a simpler three-pose cycle builder in Rigging: Pick up, Carry and Tip, with
controls and capture buttons in one place. It creates lift/pour pauses, route keys,
control keys and a soil window long enough to discharge a full bucket. Captured
poses and durations are saved with the project rig for reuse. It rejects captured
carry poses that spill and tip poses below the calibrated pour angle. Advanced
manual controls remain available in an expandable section. Creating a cycle replaces
keys inside its window (and the previous generated window on regeneration), keeping
outside keys. The source pile remains fixed; the operator still calibrates the
bucket once and chooses route pickup/drop positions. This is not automatic terrain
or rig recognition, and does not add multiple scheduled path bindings.

The cycle end is the last collection/release time, not the tipping key. Carry at
12.0s and tip at 12.3s means a 0.3s rotation; a 1.5s discharge still needs time after
that. The UI and soil guide now explain this explicitly. Route and rig saves are
separate API operations; partial failures report what saved and retain the rig draft.

Validation so far: 30 geometry/route/rig/soil unit tests, TypeScript, 34 isolated
backend path/rig/scene tests, plus 14 focused tests after adding persisted cycle
recipes and route-key validation. Hidden Electron exercises actual SideDock,
EquipmentPanel and EquipmentPlayback: dirty tab switching, hidden Setup, replay,
path-relative deposition, three-pose authoring, inadequate-tip feedback, save and
reload. No user project data was changed. Packaging Preview.7; Stable/web remains held.

Delivery: local Preview `0.2.43-preview.7` installer (282,584,805 bytes).
Packaged backend smoke passed with the guided pose recipe and timed-route data,
alongside existing CRUD/IFC/backup checks. All 11 desktop support tests passed
(the callback test required loopback access outside the sandbox). Verified actual
app styling, bundled UI/settings, ASAR version/channel and packaged backend source
fingerprint. SHA256: `A5442C74463913412E1A138B6535C934A7D30741E0F87631A752B84D11153F78`.
Installer provided for owner testing; no automatic installation or Stable/web push.


## 2026-10-27 — Visible tip capture and persistent travel limits (Preview.8)

Owner testing found two usability failures: Capture tip silently rejected poses
because its explanation was below the long form, and Setup's Set 0/1 only staged
local endpoints which vanished on unmount. Applying limits also refused the
loader's shared bucket/rocker control and any keyed control.

Capture now records the pose and shows immediate success plus the measured opening
angle warning next to the button. Invalid carry/tip stages are marked and cannot
create a misleading cycle. Validation samples the requested control values from
the bound rest pose and restores the visible transforms exactly; it no longer
relies on whichever Setup/timeline frame last rendered. It revalidates saved
captures after travel/calibration edits and again before creating a cycle.

Setup now opens on the bucket, puts Movement range first, and applies Set 0/1
immediately to the rig draft. The endpoints are explicitly slider limits, not
keyframes. A rest-anchored response curve allows wider travel without changing
shared controls, other joints' response curves or existing key values. Existing
keys intentionally use the revised movement range. Boundary-rest controls keep
that endpoint at zero; invalid endpoints report an inline error. Linked mechanical
parts retain their own ranges and should be previewed after a range change.

Setup stays mounted across tabs but releases visual overrides when inactive.
Cycle poses survive Setup edits; returning to Animate restores the edited cycle
pose. Adjust bucket travel jumps directly to the relevant part. Rig settings can
be saved while a cycle is unfinished; cycle pose edits remain a separately labelled
draft until Create & save cycle. Detailed rig authoring is collapsed and explained.

The original 77-part loader test measured only 106.5 degrees of opening with full
lift and full old tilt, against a 105-degree pour threshold. Testing a +60-degree
bucket endpoint (previously +30) demonstrates a clearer tip. This is a test rig,
not an automatic rewrite of the owner's projects or existing calibrated presets.

Validation/delivery: 32 rig, cycle, soil and route tests passed, TypeScript passed,
plus the actual panel/playback tests on both the synthetic soil fixture and original
77-part loader. Verified repeated bucket selection, keyed/shared range edits, inline
capture feedback, cycle creation, tab persistence and save/reopen. Packaged backend
smoke passed. Preview.8 UI, settings, ASAR version/channel and backend fingerprint
verified. Installer 282585853 bytes; SHA256 806A7E50DE7C72D5B192FB33747374E2E137D30BA473821798F18972213A8509.
No user project was rewritten and no Stable/web release was published.

## 2026-10-29 — Equipment collection, flexible fittings and aggregates (Preview.13)

Prepared 23 primary ConstructionVehiclesPack1 machines plus the requested KitBash
portable mixer and tower cranes A/B. Loaded, folded and extended versions were
used as references where useful rather than extra deliverables; rubble excluded.
Sources remain untouched. Each asset has a matched textured GLB, portable equipment
JSON and Blender file with root custom-property controls. All source faces are
retained; cylinder strokes welded into a common island require face-level splits.

Lessons from the wheeled excavator carried into this collection: a material is
not a mechanical part. Small fittings, branding and hose mounts must follow their
actual host, not the nearest large piece sharing that material. Final Bobcat review
found cab bolts incorrectly following lift/curl; explicit ownership corrected them.
Blender follower parenting must preserve the inverse of the aiming frame rather
than cancel the animated stroke transform. Source objects are renamed before root
creation so GLB node names do not acquire unstable .001 suffixes.

Prosota now preserves follower mount roll, orders dependent followers and rejects
cycles. Flexible hoses retain authored geometry, weighted along a rest curve between
moving endpoints; buffers are owned, restored and disposed with the binding. Backend
validation/persistence carries optional curve data. The prepared crane ropes use
the same visual deformation capability, without load or sway physics.

Bulk material adds soil, sand, gravel and rocks plus a preloaded-body mode. The two
dump trucks include starting volume metadata and rear discharge calibration. Fine
material remains a continuous surface; coarse material uses bounded reusable stone
instances. Deposition is relaxed to avoid needle-like piles. All four material tests
carry and release 8 m³ without losing volume. This is not a live excavator-to-truck
receiving system; tailgate collisions, per-stone mechanics and procedural aggregate
3D export remain unsupported. Tracked belts stay rigid. Per-model limits are explicit
in the catalogue, including the grader's limited controls and simplified Bobcat lift.

Validation: all 26 pass actual Prosota import/remapping, 30 sampled finite poses and
rest restoration; all Blender joint/rigid-follower checks pass. Reviewed rest and
posed renders. 33 frontend rig/soil/cycle tests, TypeScript, 8 backend rig tests,
11 desktop tests and packaged-backend smoke pass, including flexible followers and
preloaded aggregate persistence. Verified packaged ASAR version/Preview channel and
backend source fingerprint. First packaging attempt could not resolve GitHub in the
sandbox; the authorized network retry succeeded. The first added smoke assertion
omitted the required name on PUT; fixed the test request and the full smoke passed.

Delivery: 26 assets, 265 files, 1,805,357,880 bytes, every copied SHA-256 verified, at
`D:\BIM Assets\Prosota Assets\Prosota Rigged Equipment\2026-10-29`.
Catalogue links/search/rest-pose switching checked. Preview installer
`Prosota-Planner-Preview-0.2.43-preview.13-Setup.exe` is 282,671,375 bytes;
SHA-256 `C22E947BD1D66E0BF03F58D21309362BF3BC149463290FCD2E27885B95DCE56C`.
Local owner-testing delivery only; no automatic install and no Stable/web push.
See `docs/EQUIPMENT_LIBRARY.md` and the expanded `docs/SOIL_SIMULATION.md`.

## 2026-10-29 — Compatible worker motions and timed actions (Preview.14)

The owner's correction was valid: rejecting an ActorCore motion in Prosota does
not prove the user must retarget it manually. The importer was comparing rest
axes/proportions too strictly. Compatible CC rigs now map shared bone names and
parent relationships and adapt rest-frame rotations and positional deltas during
import. Unrelated/ambiguous hierarchies still fail clearly. Body-motion import
omits facial morph tracks with a notice. Batch FBX import appends clips in one
new immutable asset version without replacing the character's materials.

Actual iClone idle/walk exports revealed a separate multi-metre starting root
offset. Normalize the horizontal starting offset for compatible CC motion clips,
preserving subsequent travel and vertical displacement. Do not apply this to the
character's ordinary pose import. This fixed a female worker apparently leaving
the scene when switching to an idle clip; visual checks must examine actual posed
geometry as well as successful skeleton matching.

Timed work actions use the shared Date/Seconds/Frames timeline and a deterministic
mixer, blending with the normal walk/idle clip. Route stops hold progress during
an action and shift later route keys. Timed attachments follow named hands or
equipment parts after skeleton and rig evaluation; offsets are metres independent
of imported bone scale. Definitions persist in the scene recipe, with parent/cycle
validation and replacement cleanup. Panel closure does not own playback state.

Compatibility checks passed for 139 construction files across 15 workers (2,085
combinations). Two actual workers, M-0026 and F-0012, have prepared local GLBs with
idle, walk, drill-floor and excavator-operation clips. Rendered poses were reviewed.
The real scene fixture passed route pause/continue, animated hand attachment,
panel close, save/reopen, backwards seek, release visibility and Frames UI. All
16 relevant frontend tests, TypeScript and three backend validation tests passed.
Direct pytest initially activated the repository's unrelated local PostgreSQL
fixture; the standalone schema tests use unittest and passed.

This first workflow requires manual prop/seat offset alignment and suitable clips;
it does not provide hand/foot IK, automatic entry/exit, crowd avoidance or live
driving. The full requested simulator direction remains broader than this delivery.
See `docs/WORKER_ACTIONS.md`. Packaged backend persistence smoke passed, including
stored action clips/blends, hand offsets and missing-parent rejection. UI build,
ASAR version/channel and backend fingerprint verified. Packaging initially needed
a retry with network permission to fetch public Electron build resources; it then
completed. Installer `Prosota-Planner-Preview-0.2.43-preview.14-Setup.exe` is
282,676,174 bytes; SHA-256
`F520D330D63762454B6FDAD30982A5A29F58EC732A422F42C8872876925D3A7B`.
No Stable/web publish, automatic installation or user-project rewrite performed.


## 2026-10-30 — Rig audit, attachment editing and duplicate panels (Preview.15)

The repeated Construction parts cards were a React reconciliation bug: sibling
parts, actions and geography editors shared the same object-ID key. Use a distinct
key per editor role. The actual JSX regression reproduced 40 stale cards after
40 selections, then verified one card with a selection and zero after clearing.
Part inspection now runs on expansion, resets on selection changes and ignores
stale asynchronous results; its list is bounded.

The attachment runtime previously inverted the object's current transform every
frame, cancelling the viewport gizmo. Keep the editable tool in the anchor's
metre-based frame and move its parent with the animated anchor. Save drag/rotation
edits into attachment offsets, preserving the original placement for release.
Hand shortcuts and explicit Move/Rotate attached tool buttons pause inside the
attachment interval. Simulator ownership suspends attachments without overwriting
its pose, then reapplies the saved grip when it releases ownership. This still
requires a compatible hand pose; it is not automatic two-hand IK.

Audited all 26 prepared rigs at rest, individual extremes and intermediate poses,
plus combined control samples. Eleven assets required ownership corrections:
tower-crane counterweights; both KitBash cranes' braces/trolley fittings and outer
hoist falls; mobile-crane hook fittings and staged outriggers; crawler-crane deck
fixings and boom stops; luffing-crane cab/crown fittings and the full hook cable
loop; concrete-pump turntable fittings and pipe split; American mixer cab trim;
asphalt-paver auger; rotary-drill upper floor; wheel-loader headlight lenses and
bucket pins. Blender piston parenting preserves the aiming frame's rest inverse.
The last luffing-crane check caught 107 faces of the lower cable loop incorrectly
assigned to the winch run. Expanding the hook-loop selection removed the floating
fragment without losing source faces. Visual rope deformation remains approximate
and can bow at extreme luff angles; there is no tension or load simulation.

Validation: TypeScript and 45 focused frontend tests passed. Real male/female
worker and jackhammer integration checks passed mouse-driven translation/rotation,
persisted offsets, original placement, panel close/reopen, backwards playback,
release and Frames UI. The fixture logs stale TransformControls scene-graph
warnings during fixture reload, although its pose/persistence assertions pass.
All 26 models passed actual Prosota import/remapping, finite sampled poses and rest
restoration. Blender joint/follower checks also pass (worst joint matrix error
about 3.8e-6). Original face counts, material assignments, UVs and normals remain.
These checks are not a claim of collision-free movement at every combination.

Built UI and Preview installer; verified ASAR version/channel, packaged settings
files, unchanged backend source fingerprint and installer SHA-256. The backend was
not changed in this audit. Preview.15 is 282,676,934 bytes, SHA-256
`A66170FD8C41202A65DAE5ABDF40DCA0A6668F2871A336E0370D2C705B9CC903`.

Delivered 26 model sets, catalogue and installer as 265 files (1,805,296,594 bytes)
to `D:\BIM Assets\Prosota Assets\Prosota Rigged Equipment\2026-10-30`.
Every copied file hash verified; catalogue links, search and rest/posed switching
passed. Kept the 29 October collection and the owner's corrected Blender source.
Users must import each revised GLB with its matching preset; installing the app
does not replace geometry already saved in projects. No auto-install, project
rewrite, main push or web publication. See EQUIPMENT_LIBRARY.md and WORKER_ACTIONS.md.

### 30 October 2026 — Worker and prop HTML catalogues

Added matching local catalogues at
`D:\BIM Assets\Prosota Assets\Catalogues\2026-10-30`:
`workers.html`, `props.html`, and an `index.html` collection hub that also links
the existing equipment catalogue. Includes 15 workers, 90 main props, and 74
motion entries (70 construction actions plus four male/female idle/walk clips).
There are 69 in-place work files and 70 travel-variant files; drill-floor is only
in the latter folder. Do not present the missing variant as available.

Rendered 105 real model thumbnails. Worker thumbnails use compatible idle clips
without changing source FBXs. Seven transparent GLBs are displayed with their
main props and linked as companions, not duplicated as complete assets. Cards
distinguish static sources from the three prepared KitBash rigs. Included the
two existing worker action sample GLBs; all other model/motion links point to
original asset folders, avoiding duplication. The new catalogue is 62.4 MiB.

Verified all images decode, 515 local links resolve, search/category/collection
filters work, and desktop/narrow layouts have no horizontal overflow. Inspected
all thumbnail contact sheets and rendered pages. Verified SHA-256 for all 111
delivered content files; manifest is alongside them. Reproducible inventory,
render, build and review scripts are under `outputs/asset-catalogues`.
No app build, deployment or source-asset changes were needed for this task.

### 30 October 2026 — Worker preview correction and visual simulation direction

Corrected the catalogue thumbnails for F-0011, M-0016 and M-0017. Their combined
clothing/body texture atlases were being rendered with whole-mesh alpha blending,
causing sorting artefacts at the face, collar and ankles. Compared blended, opaque
and masked renders of all three actual workers. Masking at 0.5 preserves the trim
cutouts and fixes the gaps; forcing opaque reveals unwanted goggle surfaces.
The renderer now uses an explicit three-worker catalogue correction. Do not apply
this rule indiscriminately to genuinely translucent assets: these atlases also
contain intermediate alpha values. Original FBXs and the application importer
were not modified by this thumbnail fix.

Copied the three previews into the existing D: catalogue and updated its manifest.
All 111 content hashes verify. The rendered catalogue check passed 515 local
links, all images decoding, filters and narrow/desktop layouts.

Studied Reallusion's Motion Planning and MD prop documentation: scene-bound
actions, interaction calibration, portable objects, conditional waits, occupancy,
parallel actions, interruptions, subgraphs, reusable sets and in-scene outputs.
Compared these with the current solver, handling playback, path sampler, worker
actions and attachments. Research used public pages/manuals, not a hands-on iClone
test. Findings and source links are in `VISUAL_SIMULATION_PLAN.md`.

Owner clarified that existing authored paths, curves and timed pauses are adequate
for vehicles and pedestrians. Prioritise reusable methods and discrete-event
coordination of existing animations, rather than autonomous driving. The principal
gap is connecting solver events to physical scene units and coordinated animation
tracks. The solver already allocates internal resource slots; its emitted events
do not retain the corresponding stable scene-unit identity. Current handling
playback does not automatically choreograph every resource.

Proposed milestones: one complete reusable worker/tool method, a resource-driven
load/haul/tip method, actual element handoffs with visual scenario comparison,
then broader templates and optional graph composition. Separate operational time
from playback compression; share curved-route lengths; preserve user-authored
keys; distinguish task backlog from parked vehicle queues. These are a documented
implementation plan, not claims that the new orchestration features are shipped.

### 1 November 2026 — Resources for imported and manual schedules

Removed the IFC-only restriction from Generate Resources. The planner now uses
existing IFC recipes when available and conservative task-description rules
otherwise, shared with Auto Assign Resources. New inferred trade/plant entries
start at zero cost; users review rates and capacity. Existing pool entries and
assignments are reused. Ambiguous matches, procurement/design work and unclear
activities remain explicit review items. Material quantities are never inferred
from names alone.

Manual resource creation and assignment already worked without IFC. Verified
create, update and delete through the real API. Also corrected bulk generation:
resource-only changes must not run CPM/hierarchy rollups, since that unexpectedly
rescheduled imported dates. New activities/relationships still trigger scheduling.

Validation: 12 targeted frontend tests and TypeScript passed. An isolated
PostgreSQL/FastAPI run imported the owner's 202-row data-centre P6 schedule with
zero IFC links, generated 15 resources and 120 assignments, and verified repeat
runs made no duplicates. Edited resource rates/capacity survived generation.
Every activity's dates, duration and constraints stayed unchanged. Manual
assignment utilisation changes recalculated costs correctly. No live project
records were changed. Reproduction scripts and Resource_Validation.json are in
outputs/data-centre-schedule-20261031. Packaged as Preview 0.2.43-preview.22.
The rebuilt packaged backend passed the desktop persistence/backup, resources,
3D parts, rigging, simulator and IFC revision smoke checks. The installer checksum
and inclusion of the rebuilt backend were verified. Production publishing remains
separate.

### 3 November 2026 — Resource Tracking colour contrast

Resource totals inherited the saturated resource-header background, leaving
overallocation warnings as red text on blue. Kept the chosen header colour on
resource identity cells and gave the time grid separate, theme-aware backgrounds.
Overallocated budget figures now use dark red text on a pale red highlight, with
an explanatory tooltip. Custom resource headers choose a readable black or white
foreground. Expanded assignment hover colours also respect dark mode.

Validation: TypeScript and the desktop UI build passed. A disposable browser
fixture rendered the actual Resource Tracking widget with production CSS and
verified light/dark contrast, a pale custom header, warning toggling, expanded
assignments and Budgeted/Actuals/Earned Value together. Resource rows remained
30px high. Reviewed the light and dark screenshots in
outputs/resource-colour-review; verification.json records the checks. This is a
presentation change; resource calculations and saved project data are unchanged.
Packaged Preview 0.2.43-preview.23 and verified the installer SHA-256 against its
release manifest, plus the packaged version/channel and UI. Installer supplied
locally; no production deployment or automatic installation.

### 3 November 2026 — C: storage cleanup and backup relocation

The repeated installer upgrades accumulated 49 automatic Preview backups,
totalling 35.86 GiB, in AppData. Moved them to
`D:\BIM Assets\Prosota\Desktop Preview Backups`, verified every file against its
source using SHA-256, then replaced the original AppData backup directory with a
Windows junction. Future version-change backups now land on D: through the same
application path. This is a machine-local relocation; no application code or
backup-retention policy changed. Live project data and databases remain intact.

The earlier `backend/uploads` junction to `D:\BIM Assets\Prosota\uploads` is
unchanged and was excluded from the C: usage scan. Audit records and per-backup
checksums are in `outputs/storage-audit-20261103`.

Deleted a further 12.02 GiB of disposable files: isolated desktop smoke-test
databases (3.96 GiB), PyInstaller build intermediates, unpacked Stable/Preview
build duplicates, superseded .21/.22 Preview and .41 Stable installers, and the
npm download cache (5.48 GiB). Source assets, installed dependencies, live project
files, personal downloads and Git history were preserved. The latest local
Preview .23 and Stable .42 installers both still match their manifest SHA-256.
All specified cleanup targets are absent. C: finished with 128.73 GiB free;
47.88 GiB of file content was relocated or deleted (other system activity can
affect the net free-space change). The relocation and cleanup scripts are scoped
to explicit paths and refuse junctions in deletion targets.

### 6 November 2026 — Fort Tower IFC native-memory abort

Reproduced `Aborted(native code called abort())` with the user's original
`Fort Tower_R2023.ifc` (1,986,263,821 bytes, IFC2X3). The IFC records opened,
but `LoadAllGeometry` retained generated geometry until the 32-bit WebAssembly
heap reached its limit. This export contains roughly 9.8 million faceted faces.
Changing file names or re-exporting the model was not necessary.

The shared IFC loader now uses `StreamAllMeshes`, extracts owned geometry buffers
inside each callback, and copies placement matrices and colours before the
native per-element cache is released. It retains the existing batched renderer,
selectable element identities, material UVs, reflected geometry handling and
shared federation origin. Failed loads dispose the API and temporary geometry;
the shared origin is committed only after a successful scene build. IFC
properties remain available through the open model.

Validation: TypeScript passed; six focused tests passed, including real IFC
parity, callback lifetime, repeated and multipart geometry, mirrors, selection,
shared origin and failure cleanup. The complete original Fort Tower file built
11,724 elements and 27,657 unique shapes. A separate Electron test using the
actual frontend loader rendered it successfully in about 27.5 seconds, with
54,811 placements and no WebGL error or lost context. Sampled IFC GlobalIds and
selection/materialisation checks passed. The rendered screenshot was reviewed.
Evidence is in `outputs/fort-tower-render-result.json`,
`outputs/fort-tower-render.png` and `outputs/fort-tower-scene-result.json`.

This removes the demonstrated native geometry-cache failure, not the overall
memory cost of very large IFCs; the full scene CPU test used about 9 GB RSS.
Desktop hotfix version is 0.2.44 on the existing Stable application identity,
so it opens the user's existing Stable workspace. The public website release
catalogue remains at its published version until a separate publishing request.

Packaged and verified `Prosota-Planner-Stable-0.2.44-Setup.exe` (282,706,418
bytes). The packaged UI matches the tested build and contains the streaming IFC
loader; the packaged application identifies itself as Stable 0.2.44. Installer
SHA-256 matches its release manifest:
`E6A37B7D4E9475EBE219AD0B9BAC23A447B4C2788BB26BD59398F389A676841D`.

## 2026-11-06 — IFC material mapping after the Fort Tower streaming fix

The geometry loaded in 0.2.44, but the Materials panel incorrectly reported
"No model materials loaded." Reproduced `Map maximum size exceeded` during
`extractRealisticMaterialInfo`: the type lookup indexed every IFC record,
including millions of geometry points and faces. The caller then cached an
empty mapping as though the read had succeeded. This was a Prosota lookup
failure, not missing material definitions in the user's export.

The type index now bulk-loads only IFC elements, plus any rendered non-element
types such as spaces and annotations. It keeps the per-model cache and includes
selected pieces materialised out of the renderer's batches. Failed material
reads no longer become cached empty successes; the panel identifies the failed
models and offers Retry material lookup.

Validation: 12 focused tests and TypeScript passed, covering bounded indexing,
native model IDs, styles, direct material overrides, inherited layers, selected
pieces, reopened handles and the existing streaming/material checks. The hidden
Electron test loaded and rendered the complete original Fort Tower IFC, then
read 65 material entries covering all 11,724 elements in about 0.151 seconds.
Concrete, brick, glass and grass mappings were present. The complete load,
selection and material check took about 24 seconds; the render was reviewed.
Evidence: `outputs/fort-tower-render-result.json` and
`outputs/fort-tower-render.png`.

Prepared local Stable hotfix 0.2.45 using the existing application identity and
workspace. Public release catalogue and website are unchanged; installation
is left to the user.

Packaged and verified `Prosota-Planner-Stable-0.2.45-Setup.exe` (282,706,553
bytes). All 52 packaged UI files match the tested build, and the packaged app
identifies itself as Stable 0.2.45. The installer checksum matches its manifest:
`7250A94602320635816A6808108D95E660735DE6C55C309EAE3EC2C623E84816`.

## 2026-11-07 · Fort Tower material lookup on reopening (Stable 0.2.46)

The installed app could draw the complete tower, then abort in the native IFC
reader before the Materials panel populated. The isolated material test missed
an important part of reopening a project: the IFC Data panel also enumerated
every entity type, including the geometry records. The two panels now share
one index. It asks the reader only about IFC element types and adds other
rendered products (such as spaces) from the scene. Closing the model releases
the index with its handle.

Regression check: open the real 1.99 GB IFC, render, read the spatial tree,
expand IFC Data, select an element and read material mappings in the same
session. The renderer completed 17,785,021 triangles; material lookup returned
65 mappings for 11,724 elements, including brick, concrete, glass and grass.


## 2026-11-11 — Linked activity editing and Activity Table controls
- Request: reduce activity edit lag; add name/code search and Select Linked next to Isolate Linked.
- Scheduling detail form previously submitted unchanged blur values; grid Enter followed by blur could submit the same pending edit twice. Skip unchanged form/grid values and identical pending submissions.
- Genuine activity edits now refresh activities, relationships and resource assignments (including CPM cascades), retaining the unchanged model links, calendars and resource pool. This reduces the post-edit request count from six to three and avoids rebuilding link-derived data. Undo and general refresh retain full loading.
- 4D table search matches name/code case-insensitively, preserves ancestors, searches within isolation, and shares rows with the Gantt. Clearing search restores collapse state. Select Linked reuses qualified IFC/mesh/site selection used by collections without changing isolation.
- No changes to the surface workaround or project data. Live Tower-project latency has not been measured; no claimed speedup percentage.
- Validation: TypeScript and production frontend build passed; nine focused search/profile/selection tests passed. Live UI timing and desktop installer packaging were not performed for this change.
- Preview 0.2.49-preview.8: desktop UI rebuilt, settings assets restored, backend fingerprint and release-channel tests verified. Installer packaging blocked by Windows EPERM (Electron cache rename; local-runtime fallback then failed creating bundled PostgreSQL locale directory). No completed preview.8 installer and no publication. Finish from normal PowerShell with npm.cmd --prefix desktop run package:preview.

## 2026-11-11 — Close-view sun shadows
- Found shadow XY bounds shrinking around the model centre rather than the viewed target; far depth also shrank with zoom. Fit light-space XY bounds around the orbit target while retaining full model depth. Shared ShadowFrustumSync fixes main and comparison panes. Sun direction and authored clipping remain unchanged.
- Shadow reuse key now includes focus and target so panning refreshes the map. Existing animation opacity/shadow tests plus off-centre Y/Z-up focus, zoom-depth and pan-key regressions pass (5 tests). Screenshot symptom has not been verified in the live Tower project; no separate AO fault established.
- Included in prepared preview.8; rebuilding desktop UI before installer handoff.
- Final close-view validation: TypeScript passed; desktop Preview UI build passed and desktop settings files restored. Installer still requires the normal PowerShell packaging step because of the previously recorded EPERM failures.
- User completed preview.8 packaging from normal PowerShell. Verified installer exists (282,819,161 bytes), SHA-256 matches release manifest, bundled app metadata is 0.2.49-preview.8 / preview, and every bundled UI file matches the latest desktop/dist including close-view shadow changes. No publication performed.


## 2026-11-11 — Clear stale bulk activity link target
- T-0056 stayed in the bulk link picker after changing activity selection because DataPanel retained draft state for its entire lifetime.
- Pass activity selection into DataPanel; clear proposed activity/profile on changed activity or element membership. Remount only the picker on that context change to clear its search/dropdown state. Saved assignments remain untouched. Stable sorted membership keys avoid clearing drafts on unrelated renders.
- Prepare preview.9 so the already-built preview.8 remains identifiable.
- Validation: TypeScript, desktop UI build and bundled backend fingerprint passed. Settings assets restored. Preview.9 installer requires normal PowerShell packaging due to existing sandbox EPERM limitation; live UI verification pending.
- User completed preview.9 packaging. Verified installer (282,819,548 bytes), matching SHA-256 manifest, bundled preview.9 metadata, and zero differences between bundled UI and latest desktop/dist. Live selection behaviour still awaits user confirmation.


## 2026-11-11 — Startup and post-edit viewport responsiveness (preview.10)
- User reports preview.9 still severely stalls at startup and after activity edits. Previous HTTP/no-op edits did not address the main render work.
- Timeline resolution previously rebuilt geometry/material bindings on every activities response. Date/name-only changes now retain resolved targets, rest poses, material references and stagger order; update dates in place and invalidate the playback date cache. Profile changes, valid-date transitions, geometry/link changes still fully resolve. Disabled variance/clash maps do not invalidate binding reuse.
- Removed shader needsUpdate writes for animation colour changes (colour is a uniform). Scatter/array children now inherit parent site animation rather than independently resetting material opacity each frame.
- IFC scene assembly yields on an 8ms cooperative budget while filling geometry and placement batches, with serialised shared-origin commits to retain federation alignment. Native OpenModel and StreamAllMeshes remain synchronous; this is NOT a complete worker-based parser solution and no total startup speedup is claimed.
- 17 focused tests passed, including real IFC geometry identity/properties, cleanup, shared coordinates, yielding, scatter ownership, reverse opacity/grow/shadows and 20,000-link date updates with no geometry access. TypeScript passed before final date-parse deduplication; final build/check follows. Tower live timing is not yet measured.
- Final validation: TypeScript, desktop UI build, backend fingerprint and date-update regression rerun passed (20,000-link helper ~11ms on this run). Settings assets restored. Prepared preview.10; installer remains to be packaged from normal PowerShell, as earlier sandbox EPERM restrictions persist. Full live startup/edit-to-orbit latency not measured.
- 2026-11-12: User completed preview.10 packaging. Verified installer (282,818,980 bytes), matching SHA-256 manifest, bundled preview.10 metadata and zero differences against latest desktop/dist. Live Tower startup and edit-to-orbit responsiveness remain unverified.

## 2026-11-12 — Preview .11: selection detached IFC animation
- User reported an assigned cabin remained visible at time zero after selection/deselection.
- Found TimelinePlayback's selection migration lookup was cleared but never populated. Newly materialized IFC meshes therefore escaped timeline ownership.
- Publish the lookup with resolved batch targets; retain separate entries for equal expressIDs across models. Selection migration initializes the current paused-date state and retains activity bindings.
- Validation: production migration wiring regression (including two models with the same expressID), animation opacity/shadow regressions, schedule update regressions, and TypeScript passed. Live Tower cabin verification remains pending.
- Preview .11 UI production build passed; desktop settings files restored and backend fingerprint verified. Installer packaging awaits normal PowerShell (prior sandbox packaging EPERM). No Stable publication.

## 2026-11-12 — Preview .11 additional site reverse-scrub restoration
- User reports scattered trees on Clear Vegetation removal remain absent when returning to time zero until selection/reload.
- Site animation restored group visibility/alpha but never material.visible. Preserve authored site surface state on display variants, avoid taking a faded replacement's zero opacity as the original, and restore material visibility on reverse scrub.
- Added nested scatter regression covering material visibility reset and replacement while removed. Twelve focused animation/selection tests passed. Live Tower confirmation pending; retain .11 to include both reported fixes in the next package.
- TypeScript and updated Preview .11 UI build passed; desktop settings restored. Installer must be repackaged to include this additional change.
- User packaged Preview .11 on 2026-11-12. Verified installer SHA256 matches release manifest, bundled app metadata is 0.2.49-preview.11 / preview, and all bundled UI files match the latest dist containing both selection migration and scattered-tree material visibility changes. Live project verification remains pending; no publication.

## 2026-11-12 — Preview .12 scheduling edit latency
- Duration and predecessor edits still slow in Scheduling screen. Found CPM and hierarchy post-commit refresh loops issuing one SELECT per changed activity (hundreds after a cascading edit).
- Added refresh_changed_activities: SELECT IN batches of 500 with populate_existing, retaining identity-map references and loading server-generated/expired fields. CPM math, rollups and spread pruning remain intact.
- ActivityLogic now uses refreshActivityEdit (activities, relationships, assignments), avoiding calendar/resource/model-link refetch on each predecessor edit.
- Added 600-row PostgreSQL regression asserting two queries, restored expired fields and unchanged object identity. Existing default test DB has stale schema; validation uses a newly created isolated prosota_edit_perf_test_20261112 database.
- TypeScript and Preview .12 UI build passed. Backend rebuild and CPM regression suite in progress; live Tower latency not yet measured.
- Validation: 37 PostgreSQL scheduling tests passed in the isolated test database. Direct 600-row refresh comparison: old per-row path 0.378s / 600 queries; batched path 0.011s / 2 queries. This measures only refresh cost, not total Tower edit latency.
- Final: Preview .12 UI and PyInstaller backend built successfully. Runtime backend updated, fingerprint verified, and app.services.activity_refresh confirmed inside the executable PYZ archive. Installer packaging remains the normal user PowerShell step due to prior sandbox packaging restrictions. No Stable publication.
- User packaged Preview .12. Verified manifest/installer SHA256 match, bundled .12 Preview metadata, zero UI mismatches, and bundled backend executable matches the rebuilt runtime; source fingerprint passes. Live duration/predecessor edit latency remains to be checked.


## 2026-11-12 — Preview .13: unlinked WBS/activity lag and wider performance audit

The .12 row-refresh batching did not address the main scheduling work: name edits still ran CPM plus two hierarchy passes, and six-year calendar spans were walked repeatedly per activity. Metadata-only updates now skip schedule recomputation; inspector PATCHes contain only changed normalized fields, preserving untouched datetime precision. Name responses update one row; creation/outline edits no longer reload model links and resource pools. Inspector clean fields follow inline edits while unsaved typing is retained.

Shared request-local calendar cumulative totals preserve original partial-day/minute rounding. A 661-range comparison (600 six-year spans plus exceptions/reverse/partial cases) matched exactly: 1.427s original versus .012s cumulative. This is NOT an end-to-end UI speed claim. Schedule/duration changes still run CPM and hierarchy.

Broader audit: defer resource spreads and derived resource work while on Activities; abort obsolete spread reads; suppress hidden 3D idle polling/listeners. Lazy feature imports cut the measured app.main import phase from 5.494s to 2.716s, not a complete installed-startup timing. Added bounded, memory-only renderer timings and server duration/slow route logging for remaining real-project stalls. No blanket stale-data cache or visual-quality reduction. See PERFORMANCE_AUDIT_2026-11-12.md for coverage, limits and tests.

Tests: 38 scheduling regressions; 55 optional-feature/calendar tests plus 14 subtests; 12 animation/edit front-end tests; 27 resource/undo/read front-end tests; resource demand-loading test passed. Tests used the isolated prosota_edit_perf_test_20261112 database, not project data.

Final validation: WBS/profile regression suite added 16 passes; diagnostic bounds/redaction passed. Total 109 backend tests plus 14 subtests and 41 frontend tests. Preview .13 UI and backend builds prepared; installer is not yet packaged or published.

Runtime copy/fingerprint verification passed; archived services and deferred IFC/AI/Excel dependencies verified present. Final UI build and TypeScript checks passed. Packaging must be run from the user PowerShell because installer packaging is blocked in this session.


## 2026-11-13 — BIM paused selection and unused resource work (Preview .14)

User reports Tower startup and orbit lag after linking elements, including with AO, shadows and transmission disabled. Read the Preview backend log: resource-spread bulk requests took 4.315–5.517 seconds, with model content-version and simulation requests also taking roughly 4.3–4.5 seconds. These are observed request durations, not proof that the spread request accounts for all viewport lag.

Confirmed source issues and changes:
- TimelinePlayback notified FourD React state on every rendered frame with an active selection, even at an unchanged timeline date. Notify only when the date changes. Keep per-frame material, visibility, path and edge reconciliation intact so selection and reverse-scrub fixes remain active.
- FourD enabled the multi-year resource spread request whenever the BIM workspace was active, even when both resource windows were closed. Enable only for Resource Tracking, Resource Usage, or a requested cost chart in capture settings. Capture settings notify the parent when cost-chart demand changes. Captures with a cost chart reject while that data is loading or failed rather than silently exporting missing figures.
- Do not compute monthly export cost totals and per-resource breakdowns when the cost chart is disabled.

Validation: 21 targeted frontend tests passed, including executing the production frame callback across 121 paused frames (one React notification, 121 reconciliation calls), forward/reverse date changes, resource demand/abort, selection migration, scattered-tree restoration and resource figure semantics. Final TypeScript check and production desktop UI build passed; bundled backend fingerprint verified.

Limits: No user project data changed. The live Tower window was not accessible in the available process/tool session. The independent Electron rendering fixture could not launch (exit -2147483645, no output); its existing result file is dated 11 November and is NOT a current test result. No live FPS/startup improvement claimed. Preview only; installer packaging still requires the user's local package command because that action was blocked in this environment previously.

2026-11-13 diagnostic access: Preview's custom View menu omitted toggleDevTools, so the suggested Ctrl+Shift+I shortcut was not registered. Added Preview-only Developer Tools menu item with explicit accelerator. node --check passed and Preview channel/data-folder verified. Local npm desktop start uses the built .14 UI and existing Preview data; installed .14 executable is unchanged until repackaged. Live Tower performance trace remains pending.


## 2026-11-13 — Preview .15 broader responsiveness pass

After .14 remained slow, audited shared request/undo, scheduling/resource and BIM interaction/frame paths. See PERFORMANCE_AUDIT_2026-11-13.md for precise scope, benchmarks and limits. Fixed hidden-geometry pointer hit-testing before triangle intersection (viewport raycasters only); unnecessary whole-model material invalidation on first/last selection when Fade Unselected is off; per-frame inspector React refreshes; unlinked site-context material traversal; repeated clipping-array allocation and site material serialization. Resource API supports opt-in sparse demand, chart computation visits actual cells, and resource invalidation tracks duration/utilisation changes even within an unchanged global range.

Controlled measurements: six-year/500-assignment demand generation 777.28→10.19 ms, 1,095,500→7,143 rows with identical 57,144 hours; five chart calculations 751.42→21.51 ms with deep-equal results; twelve rays against 800 hidden meshes 232.36→0.02 ms. Not installed startup/FPS measurements.

Full frontend run: 350 passed, two skipped; final inspector notifier and targeted regression tests passed (351 unique passes). Backend resource/scheduling tests: 19 passed plus one sparse API integration test. TypeScript passed; backend rebuilt. Project data untouched. No Stable publication. Live Tower responsiveness still needs verification; source/runtime tests do not establish that all perceived lag is resolved.
Final .15 validation: production UI build passed (17.82s); copied desktop settings assets; backend runtime copy/source fingerprint passed and archived assignment_cells implementation verified. Preview .15 is ready for local start or user-side installer packaging.


## 2026-11-13 - Orbit investigation after Preview .15 (prepared .16)

User confirms orbiting remains severely slow with AO/shadows off and Simplify while orbiting enabled. The .15 tests did not establish live Tower responsiveness. No desktop/browser interaction tool is exposed in this session; no live FPS or GPU profile has been obtained.

Confirmed and addressed two additional sources of work:
- Simplification visited only still-batched IFC pieces. Grow profiles and individual edits materialize pieces, removing them from that path. Apply the existing screen-size threshold to indexed individual IFC meshes too. Keep temporary movement hiding separate from schedule/manual visibility; ending a drag restores the current schedule/hide verdict, including changes made during the drag. Nearby geometry remains visible. Restore on cleanup/settings changes and detach control listeners.
- Glass/translucent and outline mirrors scanned unchanged batch instances every frame. Observe batch visibility mutators and texture versions, and skip unchanged copies. Section clips and root visibility still propagate independently; mapping edits explicitly invalidate surface copies. Tests cover reverse visibility, transforms, alpha changes, deletion and instance-slot reuse.

Added an opt-in Performance toolbar button showing measured orbit FPS/frame interval, CPU frame updates/render submission, last-pass draw/triangle counts, multi-draw availability and GPU identity. Bounded local samples; no uploads and no per-frame React state updates. CPU submission is explicitly not GPU execution time. This readout is needed to distinguish remaining render cost from update work in the user's real scene; these changes are not presented as a complete fix for the reported second-long delays.

Validation: 356 frontend tests passed, two skipped; TypeScript passed; production Preview UI build passed (18.02s). Existing backend source fingerprint verified; no backend changes or rebuild needed. Desktop settings assets restored. Controlled surface-mirroring benchmark: 20,000 instances over 120 unchanged frames, 58.63ms before versus 0.11ms after (about 0.49ms per original frame, not sufficient on its own to explain the user's reported lag). Unchanged-outline test confirms zero instance scans over 120 paused frames. Project data untouched.

Prepared Preview .16 for direct local startup using npm.cmd --prefix desktop start after closing the installed Preview. Installer has not been packaged or published. Live Tower frame measurements remain outstanding.


## 2026-11-13 - Live orbit measurements and paused batch work (Preview .17)

The user's .16 Performance screenshot reports 17.4 FPS / 57.6ms per frame, with 29.6ms before render submission, on an NVIDIA RTX 5090 Laptop GPU. WEBGL_multi_draw is available and the drawing buffer is 1718 x 1025. The 3.3ms/pass and one-draw/one-triangle figures refer to individual/final render passes, so they do not establish the cost or geometry count of the whole scene. An earlier console screenshot reports 54,811 streamed IFC placements; that is not a count of currently linked animation targets.

Source inspection confirmed that the paused batched-animation path still visited every linked target each orbit frame, constructing offset/colour keys and reasserting visibility even at an unchanged date. Added a batch-level gate keyed by bindings, timeline changes, React commits and observed batch visibility revisions. Manual hide/isolation and movement restoration retain their independent composed visibility. Date changes, selection/material commits and imperative visibility changes still reconcile; individual meshes and path following retain their existing per-frame reconciliation.

A controlled production-frame benchmark with 55,000 linked elements and 60 unchanged frames measured 999.32ms before versus 0.05ms after (~16.7ms per original frame). A later targeted rerun measured 1078.93ms versus 0.02ms. The scan count falls from 3,300,000 target reads to zero. These are synthetic CPU-loop measurements, not measured Tower FPS or a guarantee of end-to-end savings. Fully removed site grow/scatter groups also skip redundant bounds traversal; reverse scrubbing recomputes the cut as soon as the group is visible.

Corrected the Performance HUD to aggregate CPU submission and geometry across renderer passes, including shadows before Three resets its counters. Added separately accumulated 4D and Site update timings. Nested renders are not double-counted, idle gaps are excluded, the observer restores original methods on cleanup, and renderer.info semantics stay intact. No React updates per measurement frame and no remote telemetry.

Validation: 362 frontend tests passed, two skipped; TypeScript and production Preview UI build passed (18.35s). Tests cover paused frames, forward/reverse scrub, externally changed batch visibility, isolation, changed bindings, scattered-tree restoration, material replacement and multi-pass measurement. The initial full run exposed a missing useThree export in a hook test stub; updated the stub and reran successfully. Existing backend fingerprint verified; settings assets copied into dist. No backend rebuild or user-project data changes.

Preview .17 is prepared for direct local startup (`npm.cmd --prefix desktop start` after closing Preview). No installer packaged and no publication. The user's live Tower improvement remains unverified; use the new whole-frame HUD to assess the running build rather than treating the controlled benchmark as live FPS.


## 2026-11-13 - Remaining orbit costs after .17; prepared Preview .18

Live .17 screenshot remains poor: 16.0 FPS / 62.6ms per frame, 23.9ms before first render, 4D 23.0ms, Site 0.6ms, CPU submission 34.0ms across eight render calls, 3,350 draw calls and 47,305,672 submitted triangles across all passes. GPU remains RTX 5090 Laptop, multi-draw available, buffer 1718 x 1025. The .17 synthetic batch-loop improvement did not establish a live fix. Submitted triangles include repeated passes; these are not unique model triangle counts. The live 4D total does not yet distinguish batch scans from individual-mesh work.

Confirmed additional work: individual animation targets still build grow clipping planes, compose material values and synchronize display variants on every paused frame even while fully hidden by the schedule. At an unchanged date, hidden targets now retain their lightweight mesh-visibility reconciliation and skip those material/clipping writes. Existing transform handling is unchanged. Changed dates still run the full path; selection cannot reveal hidden scheduled meshes, and reverse scrubbing restores replaced materials, clipping and opacity. Visible animated targets remain on the existing reconciliation path.

Controlled test of the production frame callback, 10,000 individual grow targets over 60 paused frames: 608.35ms before, 52.78ms after (~10.14ms to 0.88ms per frame). Earlier run: 585.15ms / 50.39ms. This is a CPU fixture, not a live Tower FPS improvement. New tests cover reveal/removal, selection, replacement display variants, manual Hide and reverse scrubbing.

Simplify while orbiting now bypasses N8AO sampling/blur passes during an active navigation drag. The composer, scene pass, tone mapping and AO resources stay mounted; releasing the drag restores the same AO pass. The user's saved AO setting is unchanged. High-quality capture and all offline exports (including draft) retain AO. Synchronized comparison panes follow the main drag; disconnected panes do not. Hook-callback tests cover restoration, disabling simplification mid-drag, capture/export and unchanged tone mapping. This removes extra AO fullscreen passes, not the entire reported scene triangle count. No live WebGL visual/performance validation was possible in this tool session.

The Performance panel now splits 4D work into meshes, batches and paths/edges. This preserves the distinction between measured total costs and the algorithms changed here.

Validation: 365 frontend tests passed, two skipped; TypeScript passed; production Preview UI build passed (18.25s). Backend fingerprint verified, desktop settings assets restored. No user project data changes, no backend rebuild, no Stable publication. Preview .18 is prepared for direct local startup; installer is not packaged. Live orbit rate remains to be checked in Tower.


## 2026-11-13 - Mouse-release stalls and paused individual meshes (Preview .19)

Live .18 HUD: 18.3 FPS / 54.8ms per frame; 26.6ms before render, including 25.8ms individual 4D meshes and 0.0ms batch/path work. CPU render submission is 26.5ms over two calls, with 2,098 draws and 46,534,143 submitted triangles. The user then clarified that navigation gets faster while dragging but stalls again on mouse release.

Confirmed release-time cause in Viewport3D: OrbitControls.end set boostQuality=true. This caused a full viewport React commit, raised the sun shadow map from 2048 to as much as 8192 (16x texels, including map disposal/reallocation), and raised N8AO from 16/8 samples at half resolution to 64/32 at full resolution. High quality is now enabled only for explicit non-draft capture/export. Mouse release restores normal interactive AO and shadows; saved effect toggles are unchanged. Per-instance frustum culling still enables during navigation and restores afterward, but is managed by MovingQualityDriver without a React state toggle.

Idle rendering now has a 120ms settling tail instead of 1500ms. Plain pointer hover no longer repeatedly wakes the full renderer. Camera damping, timeline changes, React commits, explicit render requests and the 1-second asynchronous-resource heartbeat remain supported. Imported animation requests continuous frames only while its clip is active and its hierarchy visible, rather than every imported file with any animation keeping the renderer busy forever. Hidden clips still advance on actual idle frames. Comparison views no longer request continuous rendering merely because an import contains clips.

Individual paused 4D targets now reuse their applied material state. A lightweight guard checks actual visibility, material identity/slots, opacity/blending/depth state, clipping-array identity, transforms and simulator ownership. React commits invalidate authored colour/material/profile changes; changed dates always apply the full path. Fully hidden paused targets keep their cheap composed-visibility pass. Fresh bindings, same-date schedule updates, replacement variants, selection, manual Hide, forward/reverse scrub and simulator ownership are covered. Paths and edges retain their existing update path. An initial broader snapshot implementation failed to improve the benchmark and was replaced before delivery.

The final isolated CPU fixture (10,000 visible grow targets, 60 unchanged frames) measured 844.48ms before / 771.32ms after, with 600,000 repeated source clipping assignments eliminated. This is a modest, workload-dependent saving; timings varied under concurrent build/type-check load, including a slower candidate run. It is not evidence of a particular live Tower FPS. The concrete mouse-release quality change and removal of idle rendering bursts are independent of this synthetic mesh-loop measurement. The remaining 46.5M submitted triangles have not been attributed to individual assets or reduced by geometry simplification.

Validation: full frontend suite 372 passed, two skipped; after the final pose-guard adjustment, all six affected animation tests passed again. TypeScript passed, Preview UI production build passed (29.76s), backend fingerprint verified, desktop release-channel/data-isolation test passed, settings assets restored. Initial new mixer fixture failed because Windows line endings prevented extracting its function; normalized line endings and reran successfully. No backend rebuild, no user-project data changes, no Stable publication. Live Tower/WebGL performance remains unverified in this execution session.

Prepared local Preview 0.2.49-preview.19. Close Preview and run `npm.cmd --prefix desktop start` from the repository to use the rebuilt UI. Installer has not been packaged; the previously recorded sandbox EPERM packaging limitation remains. Packaging, if needed from normal PowerShell: `npm.cmd --prefix desktop run package:preview`.


## 2026-11-13 - Zoom, idle rendering and UI responsiveness (Preview .20)

The user reports that .19 improved orbiting but zooming, rest, buttons and workspace switching still lag. Source inspection found additional causes; this work does not establish live Tower performance.

- The installed OrbitControls emits start/end synchronously for every wheel event. MovingQualityDriver previously scanned/restored geometry per notch and left simplification off before the zoom frame. Navigation now has one session across a wheel burst and damping, with a 150ms settle window. Capture/offline export restores temporary detail immediately.
- Fiber was raycasting all click-enabled scene roots for wheel events without any wheel handlers. The viewport bypasses that work when no real wheel tool is registered. Native camera zoom, click/miss handling and actual wheel tools remain intact. A real Three/Fiber fixture with 800 visible meshes and 12 wheel events performed 9,600 mesh raycasts before and zero afterward (isolated run: 265.42ms / 0.01ms). This measures event dispatch only, not GPU rendering or live FPS.
- Side-panel typing, scrolling and drags no longer wake the viewport. React commits request one fresh frame rather than starting another continuous-render tail. Real camera movement, scrubbing, explicit animation requests and the async-resource heartbeat remain supported.
- Paused 4D caches now invalidate for scene/appearance/schedule edits rather than unrelated UI commits. Selection, material edits, transforms, isolation, clipping and simulator changes still reconcile. The section-box inputs/resolution are memoized too; otherwise a fresh empty array defeated the cache on every parent render. Comparison callers retain their prior reconciliation behavior.
- Water animation checks ancestor visibility, actual live batch instances, material visibility/opacity and the separate-surface flag. Hidden/deleted/unallocated water assignments and zero ripple strength no longer keep the whole scene rendering. Hidden site animation no longer requests continuous frames; visible animation and deterministic export time remain supported.
- Hidden BIM views no longer refetch schedules or working sequences on each edit/focus. Reactivation refreshes them. Schedule refreshes retain equal data references and depend on period/project IDs, avoiding duplicate reloads from equivalent period objects. Changed data and stale-response rejection remain tested.
- The local Performance display measures navigation (including zoom) and settled-camera work. Settled renders/sec is labelled separately from navigation FPS; a low idle render rate is expected.

Remaining limits: individual paused-target guards still inspect render state, and this pass does not reduce the previously reported 46.5M submitted triangles. No live Tower interaction/GPU capture was possible in this execution environment. Do not describe controlled test timings as an overall app speedup. No project-data migrations, Stable publication or git push.

Validation: final full frontend suite 384 passed, two skipped; TypeScript passed; Preview production UI build passed (33.88s). Existing backend fingerprint verified and desktop release-channel/data-isolation test passed. Settings assets restored in dist. Regression fixtures use production code and real Three/Fiber event routing, with simulated hook/timer lifecycles where needed; they are not a live desktop/WebGL test. No backend rebuild or user project data changes.

Prepared local Preview 0.2.49-preview.20. Close the installed Preview and run `npm.cmd --prefix desktop start` from the repository. No installer produced or publication performed; the prior packaging permission limitation remains. The updated Performance button can now report settled-camera costs as well as navigation.

## 2026-11-14 - Stable promotion preparation: startup recovery and editing UX

User explicitly requested pausing C++/Wasm, improving general responsiveness/UX and publishing to Stable. Windows source access was restored. Existing Preview .8-.20 work remains in the working tree; user project data and unrelated documents/storage scripts were preserved.

Confirmed desktop uses bundled local UI/services but verifies its saved account online before opening the main window. Added a packaged startup/recovery screen before authentication, visible account/backup/service/UI stages, a 30-second UI readiness deadline, renderer/page-load recovery, and an Open Prosota Web fallback that clearly identifies the separate web workspace. Desktop session loading also has a timeout/retry state. Authentication/approval/owner checks remain intact; this does not introduce offline login. The original different-Wi-Fi incident has not been reproduced or attributed conclusively.

Activity autosave now reports progress, success and retryable errors while keeping typed values. Cancelled relationship amendments no longer claim success. Predecessor/successor creation retained a nested component definition that remounted its fields on every parent update; rendering the same form element fixes that focus loss. Relationship mutations guard duplicate submissions and distinguish successful writes from failed schedule refreshes. Schedule refreshes retain unchanged JSON references. Initial web HTML offers a loading/reload fallback if scripts fail to start.

Cloud sign-in/session verification/revocation now use Electron net.fetch, so they share Chromium's network stack and system proxy support instead of using Node's separate HTTP stack. Local service health checks still use direct loopback fetch. Regression coverage confirms injected network retry, browser exchange and rejection/revocation of a different workspace owner's session. This addresses a concrete networking difference, not a confirmed diagnosis of the reported Wi-Fi incident.

Validation: 387 frontend tests passed, two skipped; 16 desktop unit tests passed (including failed-network retry and startup isolation); TypeScript, initial web production build (32.42s) and desktop UI production build (27.84s) passed. Five focused save/release tests passed. The final backend scheduling/resource/calendar/IFC/profile run passed 154 tests and 10 subtests in 755.25s in an isolated disposable database, including the seven previously passed performance regressions. This is not a full backend suite pass. Test databases from this task were removed. Existing backend fingerprint verified. No live Tower FPS improvement is claimed.

Prepared version 0.2.49 for Stable. Public desktop link remains the existing verified 0.2.48 release. Git staging failed because .git/index.lock cannot be created; no commit/push. Installer packaging failed first in the protected download cache; reusing installed Electron avoids that duplicate download, but packaging then failed creating a bundled backend resource directory (EPERM). No completed new installer. Isolated Electron UI launch failed; the approval policy explicitly rejected running it outside the process sandbox. See docs/RELEASE_0.2.49.md for remaining verification/release steps. No Stable publication occurred.

Owner subsequently instructed: leave desktop for now and focus on web versions. Desktop edits are retained locally but excluded from the intended web promotion; no further installer work. Web now has named sign-in/access/workspace loading stages, offline/slow-connection guidance and an explicit reload option after 12 seconds. No automatic reload, account bypass or browser-storage reset. The existing desktop download catalogue remains unchanged. Git access is still required for Preview/Stable web publication; a new installer is not a dependency.

Final web-only verification: TypeScript and Stable production build passed (19.47s); Preview production build passed with its channel explicitly selected and output kept separate (19.18s). Neither web build has been deployed. Desktop was not rebuilt after the web loading-state addition.

## 2026-11-14 - Integrate web release with Stable 0.2.48

The owner committed the prepared web changes as 72fecfa, but GitHub rejected the push because main had advanced to abad851 (Stable 0.2.48). The owner fetched and created C:/workspace/Prosota-web-release-0.2.49 on release/web-0.2.49 from origin/main, then cherry-picked 72fecfa. Reviewed and resolved all 14 conflicted files, preserving the Stable changes and the newer web work. The resolved frontend/backend trees exactly match the previously tested 72fecfa source; desktop remains identical to origin/main. The original desktop working edits were not touched.

The new worktree initially had no dependencies; a junction was denied, so dependencies were copied as ordinary files from the existing installation. Initial validation attempts could not resolve dependencies and were rerun after the copy. Git still cannot write the worktree index from this session, so marking the files resolved, completing the cherry-pick and pushing must run through normal PowerShell. No force push and no successful publication occurred during resolution.

Fresh release-worktree validation passed: 387 frontend tests, two optional tests skipped; TypeScript and production build passed (19.96s). No remaining conflict markers, no frontend/backend source differences from 72fecfa, and no desktop changes against origin/main. Backend regressions were not repeated because the entire backend tree is unchanged from the already-tested commit.


## 2026-11-14 — Preview-to-Web project transfer

- An integrated IFC export is not a whole-project transfer. Do not describe its planning snapshot as preserving site objects, non-IFC assets, all variants, or full authored state.
- Added an explicit project-folder export/import path: direct file streaming/uploads, all persisted project modules, ownership checks, remapped IDs/JSON references, file inventory verification, atomic new-project import, retry and staging cleanup. Source IFC bytes are retained without conversion.
- Kept the 128 MB IFC4 conversion resource bound. The IFC dialog now explains its scope, points to project transfer, and offers an explicit Keep source retry after a conversion-limit response.
- Added a checksum-checked legacy desktop-backup bridge using an isolated temporary development database; never restore a desktop workspace dump into the live web database.
- Current Preview project has NOT been transferred. Latest existing backup found was 1 November 2026; obtain a fresh backup instead of silently migrating old project data. Installed Preview and deployed Stable do not yet include these source changes.
- Validation: 12 backend transfer tests pass on a disposable PostgreSQL database, including real pg_dump/pg_restore bridge; frontend suite 390 pass, 2 optional skips; TypeScript and production build pass. No live Tower migration or browser file-picker end-to-end run claimed.


## 2026-11-15 - Web linked-model performance, 0.2.50

- Owner confirmed unlinking vegetation Grow assignments and reloading changed the capture from severe lag to 127.3 FPS / 162 draws. Treat this as evidence for assignment-triggered mesh expansion, not a controlled new-build benchmark. Tower's 165 Grow products reference 37,384 IFC representation items; product count alone underestimates rendering work.
- Keep Grow/removal and opacity in per-instance GPU data instead of materializing every representation. Compose animation with colour, normal/AO, shadow, transparent-copy and edge passes. Restore reused slots and preserve manual hiding when unlinking. AO's normal material lacks some standard shader chunks; testing that actual override caught a gap missed by colour-only tests.
- Use an affected-window index for active/crossed animation periods, including reverse scrubs and extended start/finish transitions. Invalidations still reconcile paused edits/visibility. A 165-product / 37,000-piece production-loop fixture averaged 4.77 ms per active update in an isolated run; 120 paused callbacks took 0.068 ms. This is not live-project FPS.
- Move IFC geometry extraction to a cancellable worker, transfer buffers and reuse a bounded content-addressed geometry cache. Cache hits, changed same-name files, corrupt records, disabled storage and oversized entries are browser tested. Synchronous property-engine opening remains a known main-thread cost.
- Distant scatter reduction must be tested against actual assets. The first vertex-only approach barely reduced the exported Beech. Keeping representative whole small components by spatial cell before vertex clustering reduced 448,223 triangles to 126,010. The setting is now labelled Adaptive detail. Selection/close views/captures/exports retain source geometry; unsupported animated/material attribute cases are excluded.
- Added real Chromium shader/worker checks to CI and an optional local GLB benchmark. Large synthetic WebGL fixture remains at two colour/shadow draw calls; removal, reverse restoration, remapped transparent surfaces, realistic/Gouraud/Phong/basic/AO passes and fading shadows pass. Software WebGL is for correctness/draw budgets, not GPU FPS claims.
- Validation: 396 frontend tests passed; two existing optional checks skipped. TypeScript and production build passed (22.63 s). Focused browser suites passed. Desktop packaging and backend/project records are unchanged. Whole-project offline readiness and traceable estimates remain proposals pending discussion; a geometry cache is not offline readiness.
- Reviewed Redhuan D. Oon's MIT BIM OOTB patterns for workers, reusable geometry, selective updates and browser witnesses. No third-party source copied. Detailed evidence, test commands and remaining limits are in RELEASE_0.2.50.md.

Publication status: git staging could not create the worktree index lock. Elevated execution was rejected by the session approval policy. No commit or push was made. A fingerprint-checked publisher is prepared at scripts/publish-web-0.2.50.ps1 for normal PowerShell; it stages only the reviewed release and refuses a non-fast-forward push.

## 2026-11-20 — Simple climbing formwork

- Move the original complete GLB with a separate vertical motion root; preserve its authored placement and internal parts.
- Schedule-linked lift heights, elapsed climb durations, manual timing overrides and geometry-top capture. Holds and reverse scrubbing are stateless.
- Persist typed climb data and reject simultaneous route/attachment ownership. Reject invalid or overlapping climb windows.
- Keep detailed mechanical cycles out of scope for assets that do not contain those moving parts.

## 2026-11-20 — TBM and piling work sequences

- Extend schedule-driven whole-asset movement with TBM chainages on an open 3D alignment and piling travel/work locations. Preserve original GLB geometry, placement offsets and internal scale.
- Synchronise selected excavation volumes with work progress. Piling uses a calibrated existing equipment slide control, then reveals a separate completed pile. Restore geometry, clipping and rig keys on reverse seek/removal.
- Use explicit Save for draft sequence editing. Validate dates, overlap, chainage continuity, tool travel and exclusive ownership of machine motion and visual targets.
- Keep this first version visual: drive volumes need splitting at sharp bends; piling uses straight travel and fixed presentation phases. No terrain boolean, tunnel lining, auger rotation or detailed installation cycle is implied.
- Validation: 13 frontend and 13 backend tests; production build; isolated Chromium scene/rig integration. Preserve unrelated catalogue edits in the working tree and publish only the reviewed feature files/patch.

## 2026-11-20 — Construction controls performance and theme polish

- Prepare climb/work schedules when their data changes rather than parsing and sorting activities every playback frame; use activity-ID maps during preparation. Explicit resolved schedules preserve schedule-edit invalidation and reverse scrubbing.
- Expand only the active lift/drive/pile editor; bound activity search results to 100 with a refine-search message and exclude already-added activities. Request equipment rigs only for piling setup.
- Apply Prosota IBM Plex Sans, 13px controls, theme-specific fields/options/text, native dark date/select controls, visible keyboard focus and consistent button states to climbing, TBM/piling, actions and sling controls.
- Add draft discard and saving feedback; skip unchanged climb field saves.
- Validation: 14 frontend tests, Chromium scene/rig regression and construction-control checks in light/dark with the application stylesheet and a 320px sidebar. Production build checked separately.

## 2026-11-21 — Suspended-load hanging pose
- One/two active lifting points now drive a static hanging pose after restoring the recorded attachment transform; support positions remain fixed.
- Added fixed-orientation override and optional load-local centre of gravity. Automatic centre uses geometry bounds, not mass properties.
- Release captures the resulting tilt. Three or more supports retain the authored pose; no dynamic or multi-crane tension solver is implied.
- Validated: nine frontend unit tests, seven backend tests, browser load fixture (tilt, release, reverse seek), and production build.

## 2026-11-21 — Multi-hook quasi-static lifting solver
- Added event-scoped rigging: up to eight fixed-length pull-only sling legs, independent hook assignments/offsets, load mass, optional leg capacities and landing elevation.
- Deterministic rigid-body relaxation and nonnegative wrench fitting report constraint error, residual, slack/tension and resultant hook forces. Explicit invalid/missing-input states; unchanged configurations cache the result.
- Added rigging editor, sagging slack visuals, per-hook rings and world-pose release. Secondary carriers participate in schema graph/missing-reference checks. Existing simple attachment modes remain available.
- Validation: 16 frontend solver/attachment tests, nine backend schema tests, real viewport two-crane motion/reverse/release and editor save fixture, production TypeScript/Vite build.
- Limits: quasi-static approximate equilibrium, bounds-derived mass centre/contact, nonunique multi-leg force distributions; no dynamic sway, detailed collision, or crane load-chart evaluation.


## 2026-11-21 - Fencing, site entrances and access tower covers

- Fit instanced framed panels to the remaining straight spans after subtracting sorted openings. Keep corners and curve boundaries and validate overlap, chainage and the combined per-fence panel count across level offsets. Legacy recipes retain the single-gap layout and renderer.
- Use physical mesh, shoes, sockets and toe boards for slab edges, weighted feet for perimeter mesh, and capped panels for hoarding. Gate leaves, boards, hardware and lights share the hinge frame. The rotating-arm turnstile is a fixed visual assembly.
- Mount the detachable net or sheet in the same normalised asset frame as the imported tower. Cache cover geometry and own each placement’s materials. Export complete covered GLBs by appending the cover to the original source buffers. Preserve the bridges, six landing openings, cage nodes and animation tracks.
- Verified six enclosure backend tests, browser checks for the real wrap and fence components, gate swing, bridge clearance, level instancing, dark controls and GLB sign export. In-process HTTP tests used disposable SQLite sessions to check preview, commit, reload, command retry and atomic rejection. Studio and WebGL close-ups were reviewed. The existing path-motion test still expects a recipe without its optional activity_id field.
- Fence preview and save now accept repeated corner clicks and paths drawn back to the starting point. The derived layout uses the existing 1 mm tolerance and retains authored closing curves. Genuine intersections report both distances along the run. Verified a hoarding perimeter with a 5 m vehicle gate through preview, save and reload.

## 2026-11-21 — Undo a site object removal

- Reproduced a 422 restoring a saved ground shape after its authoring path was deleted. A project-scoped fingerprint of the scene before removal permits the exact saved layout to be restored from the browser's Undo entry. For removals made on older builds, the server can verify the preceding saved command. Fresh geometry and live asset references continue through normal validation.
- The Remove button names the selected object. Failed Undo and Redo actions display the action name and the server's validation detail and remain available for retry.

## 2026-11-21 - Persisted site Undo and gate keyframes

The server keeps the last ten site edits with the scene, including changed object recipes and list order. Undo and Redo survive a page reload. Project revisions protect concurrent edits. Portable project exports omit edit history.

Saved fence entrances have a normalised rest pose and dated keys. Vehicle and pedestrian leaves rotate on their hinges. A turnstile advances one 120-degree passage. The renderer samples the 4D clock and updates the moving batches without rebuilding the fence. Older gates retain their authored swing.

A disposable browser project exercised both sidebar buttons through hard reloads against the real API. Undo restored the entire ground recipe. Two gate keys at 0 and 0.8 produced 0.4 halfway through, and survived Undo, Redo and reopening.

## 2026-11-22 - Site object selection and layout tools

The Site objects list reads the viewport selection. Search and range selection operate on the visible rows. Remove uses a single revision-checked scene edit for the selected unlocked placements. A browser test with 50 placements removed 30 at once, kept the locked placement, reloaded the project and restored the complete ordered scene with one Undo.

Fences and repeated objects now share a path-layout entry. Switching the layout keeps the source path and each layout's draft settings. Animation, climbing, construction actions, slings, gate posing and activity links open on demand.

## 2026-11-22 - Articulated climbing formwork and placing boom

One erection activity defines a lift. Its climb, pour and strip are phase links on that same lift. Generated tower schedules may reserve an explicit climb between consecutive core levels. Date overrides and earlier whole-assembly schedules remain supported. The core rig samples absolute dates for both platforms, panel travel and the placing boom, including reverse scrubs. The standalone GLB uses separate named pivots and demonstration clips. The original four-sided Prosota assembly can use the same rig per placement.

## 2026-11-22 - Climbing platform connections

The boom rig has pinned lift cylinders and wall brackets on all four faces. Inner guides overlap the lower gallery rails throughout the two-stage climb. Previously placed version-one boom rigs receive the connections on import using their existing material slots, placement dimensions and clip timing. Regression tests check both pin centres and the exported cylinder surfaces at intermediate poses, maximum extension and on reverse scrubs.

## 2026-11-22 - Schedule-relative placing boom animation

A reusable sweep follows each linked pour. Per-lift slew and deployment keys store pour progress and are sampled independently from the current activity dates. Re-timing a pour requires no scene write. The existing fixed-date track remains available. A browser check exercised percentage authoring, schedule changes, save, reload, Undo and Redo through the site scene API.

## 2026-11-22 - Schedule-driven crane rig sweeps

Crane rig sweeps store a calibrated hinge, an activity ID and round trips or percentage keys. Playback resolves the dates from the current schedule or simulation scenario. A rig geometry test checks two round trips, manual controls and backward scrubbing after retiming. A browser test linked a beam installation activity, saved the rig through the API, reloaded it, moved and stretched the activity and switched back to manual control.

## 2026-11-22 - Selecting a pile while editing its rig

Ctrl-clicking an IFC pile added its model to the selection, which unmounted the rig editor and discarded the open draft. The piling editor now retains the selected rig and measures the picked IFC element in world coordinates. A browser regression covers an unsaved pile row, a transformed IFC pile, ambiguous picks, a site marker and saving the sequence to the rig.

### 24 November 2026 — Split by Level selection and placement

The renderer clipped copies of the entire IFC product. Raycasts and selection bounds still saw the full product, and the element mesh index had no entry for a slice. Generate slice geometry at the saved elevations, index it through the same path as IFC meshes and retain a stable parent GlobalId plus slice index for unloaded elements and placements.

The `level-slices` Chromium fixture opens an IFC wall and checks picking at three heights, gizmo placement, unloading one slice, reopening, selective reload and unsplitting. It also covers a multi-piece wall under a rotated Z-up root.

### 24 November 2026 - Pour breaks through IFC slabs with core openings

Two slabs in Simple Struc.ifc had matching top and underside outlines but incomplete shaft linings. Split slab into pour zones now checks both cut solids. If the solid cut fails its geometry check, the tool can split a verified flat slab profile, preserve its external boundary and openings, and check the reconstructed volume. General shape operations retain their closed-solid checks.

Read-only replay covered 15 floors, four cuts per floor and both viewport up axes. The Chromium creator fixture previews both zones, assigns a pour activity, saves both GLBs and reopens them at the original slab elevation with the shaft clear.

### 24 November 2026 - Gate pose panels left behind after fence removal

Gate pose and Activity links shared the selected fence ID as a React key. Selecting one fence produced three Gate pose panels in the browser regression. Each section now has its own key. The entrance selector also checks the generated fence layout before offering a gate.

The enclosure fixture switches fences, selects ground, removes a fence with an active pose preview, removes the last generated entrance and clears selection in the same session.

### 25 November 2026 - Ground previews with many IFC exclusions

Ground from objects used to run the geometry operations on the UI thread after a short timeout. Combined phases repeatedly combined overlapping triangle meshes, including upper-storey slabs. Both preview modes now run in a cancellable worker. Clearing exclusions also discards the active preview. Material slots for individual cuts are restored on the UI thread.

For verified vertical extrusions, partition the site and foundations by their actual outlines, holes and changes of elevation. Stitch the cap and side edges before export. Use the existing web-ifc solid operator for tapered or irregular solids. Only participating source references are attached to the generated concrete.

A read-only replay used 270 slab exclusions from the Revit advanced structural sample at two ground elevations. All five phase meshes were checked for closed surfaces. The Chromium creator fixture covers cancelling, clearing during and after preview, keeping the site base, retrying, and creating individual excavation volumes.

### 25 November 2026 - Background visible through shallow foundation cuts

The RST Sample IFC exports pile caps and six-metre steel pipe piles as IfcSlab. The pipes have additional triangles around the shaft between identical end profiles. A single such mesh sent the entire site through a 3D boolean. In a replay the underside remained visible, but rays from above missed the excavation floors. Total volume alone cannot verify the visible surfaces.

On a site with vertical sides, generate the remaining soil and removed soil directly from each excavation footprint and formation elevation. Overlapping cuts expose the deeper floor. Through-cuts open the underside. For round shafts the simulation can use the common end profile after checking the barrel, winding and closed solid with a maximum radial deviation of 3 mm. Other irregular solids retain their measured mesh for the foundation phases.

On an eight-metre-deep test base, all 294 cap and pile positions from the matching IFC hit soil at the expected depth from above and the site base from below. All five phase meshes passed the closed-solid check. A Chromium regression reloads a generated ground GLB with a soil finish and varies the backdrop to distinguish a real through-cut from a shallow dig.

### 20 December 2026 - Fort Tower 4D handover and browser recovery

The 14 December session used Planner's project import, activity links, camera tracks and **Export Video**. The Level 11 five-day cycle is the reference for the editable sequence. Trimming and presentation graphics came after the native export. The successful session record does not identify the browser. The separate excavation film is a visual reference only. It does not complete the activity in Planner.

On 20 December, Stable Web 0.2.50 opened **Fort Tower - 4D Construction Sequence** in cloud Chrome. The activity table and site list loaded. **T-0005** already had three links under **Browse** — the excavation footprint, the earth perimeter and **EX-01 / North excavation face**. The earlier export has only the two ground links. Reusing it wholesale would lose the later excavator placement.

**Retry 3D view** still reported a disabled WebGL renderer. The warnings for 42 saved files, including the IFC, described failed downloads on reload. Sign-in, access to a local browser tab, model retrieval and graphics startup are separate checks. These results do not establish data loss. No project edits were made during this check.

**Resume at T-0005.** Use the existing working copy and preserve the original Fort Tower. Confirm the model renders, inspect the ground and the existing excavator, then author the cut, loading and haulage in Planner. Check Journey timing against the activity, scrub both ways, save, reopen and verify native playback and export before continuing to T-0006. Keep plant, paths, materials and camera timing editable.

**Session practice.** Start with this log and the [Commands Glossary](COMMANDS_GLOSSARY.md). Check both ends of this file because dates are mixed. Reconcile the latest relevant entries with the live state. Before a handover, record decisions, checks, unresolved issues and the next action here. Update the glossary with the controls or commands used, then verify both records.

### 22 December 2026 - Fort Tower T-0005, one editable load cycle

**Checked offline.** The saved EX-01 asset has a ten-second `Excavate and discharge` clip. The empty and loaded HT-01 files share nine truck parts with matching positions. The loaded file adds a separate `Earth` mesh. These checks concern the sample files. The live placements still need to be checked. Desktop Edge was unavailable in this session. No browser was used and no Planner project was changed.

**Decision.** Planner's [soil model](SOIL_SIMULATION.md) on main at `21fcf49` does not transfer material between machines. Test a timed visual load using the separate Earth part and a single travelling tipper. Keep the existing EX-01. Do not overlay the combined haulage clip or replace the working copy.

**Next in Planner.** Confirm the model renders and check the cut in section. Run HT-01 from the west, pause at the north face, show the load at discharge and leave to the east. Check bed alignment through the turn and timing against T-0005 in both playback directions. Save, reopen and verify a short native export before T-0006. The attachment and timing remain untested in the live project.

**Live check later on 22 December.** Cloud Chrome resumed the authenticated Stable Web 0.2.50 session in **Fort Tower - 4D Construction Sequence**. Desktop Edge remained unavailable. The 4D Activity Table showed 712 entries. T-0005 on 19 November still had the excavation footprint, earth perimeter and EX-01 at the north face. The 3D view failed again after **Retry 3D view** with the renderer disabled. The 42 download warnings covered the saved IFC and 41 TC-01 crane files. No EX-01 or HT-01 files were named in that list. The environment also failed to load. No project edits were made. Resume at the open activity when a browser with working WebGL and model downloads is available. Signing in again would not resolve the renderer error.

**Edge handover, 22 December.** The requested browser is Microsoft Edge. A direct Edge connection was unavailable to the session, so the local sign-in could not be checked. No substitute browser was used for this request. Resume from the existing conversation in the Edge side panel, verify control of the selected Prosota tab and check the 4D view before editing T-0005.

**Edge and T-0005 follow-up, 22 December.** The project chooser screenshot confirms sign-in and shows the original and the 4D working copy separately. Edge tab control is still unavailable. Keep the existing session. No live changes or uploads.

**Loading correction.** On main at `21fcf49`, `SiteToolsPanel.tsx` excludes extracted parts from the attachment editor. Prepared a standalone static load from HT-01's Earth mesh. Verified all 1,744 triangles, five material groups and placement relative to the original truck offline. Use one empty truck and the independent load. The previously proposed in-app split cannot expose the required controls.

EX-01's ten-second clip starts tipping at 5.00 s, holds full tip from 6.125 to 6.50 s and starts the return swing at 7.25 s. During recovery the bucket reaches about 3.04 m above the excavator base. The mound peaks at 3.46 m above the truck base. Check heights and horizontal clearance together in the live section before revealing the load or moving HT-01. A clash has not been established. Test timed actions and the native export as described above.

### 22 December 2026 - Native excavation playback in desktop Edge

The earlier browser access issue was resolved. The existing Planner tab in desktop Edge loaded the 3D model and rendered the working copy. Both the activity links and the three saved camera shots survived reopening. The original model was left untouched.

An extracted part could be reused as an independent asset through the scatter source control. Timed attachments then showed soil in the bucket and successive loads in the truck during a route stop. The embedded machine animation can run independently while scrubbing. Check contact and discharge in the exported frames. These loads are visual cues. The stockpile does not shrink and the crew figures hold their poses.

A solid ground removal profile avoided a speckled overlap. A shallow surface closed the opening below the cut. Check the later piling view before changing the surface height. The pile heads remained visible.

The project video player confirmed a 60-second, 3840 × 2160 native export. A second 4K export with the temporary tables hidden was checked in the player. They stayed hidden on returning to the model. Before starting the piling sequence, check the transition from the empty workface to the first pile installation. No software release was made.

### 22 December 2026 - Follow-up on timed excavation playback

In the Fort Tower 4D working copy in desktop Edge, the excavator's continuous clip could tip before the truck arrived. Continuous playback was switched off. The camera shots used timed scoops, with two truck loads during the stop and a separate stockpile movement. The sequence was observed during the render and the new 4K export appeared in the gallery. Playback of this latest saved recording still needs checking. The earlier player checks covered previous exports. Stockpiles remain static. When resuming, review arrival, both discharges and departure in the saved recording before further edits.

### 28 December 2026 - Company homepage and consultancy deliverables

The public homepage placed Planner releases ahead of consultancy and changed the introduction with the selected sector. The review branch `website/consultancy-deliverables` keeps one introduction for all four sectors, with the sector example beside the image controls. Buyers can find the commissioning offer both in the first service tile and through the direct Consultancy link. The section lists the handover for each service. Consultancy and three interactive demonstrations now precede the existing Planner section. All three use fictional data. Keep commissioned work separate from these examples.

Checked the existing public page in the cloud browser. The updated components passed a local TypeScript check and an isolated Chromium check at 22 widths from 320 to 1920 px. The homepage part of the smoke test passed. Stable and Preview layouts were exercised with sign-in and access callbacks stubbed. This did not test authentication or install the software. The local renderer used React 19 with project React 18 types. The full application suite was not run. Verified all five changed files on GitHub. No merge or production release. The Vercel preview for the review branch failed. GitHub reported no cause and the build log required sign-in. The previous documentation branch check also failed, which does not establish a shared cause. Next inspect the first error in the branch build log, then verify the demonstrations and real Planner entry points in a successful preview before promotion.

### 28 December 2026 - Private interactive homepage review

Published an owner-only static preview from the website/consultancy-deliverables homepage with its original company images and fonts. In cloud Chrome, checked the sector selector, corrected lift date, monthly pile variance, leading wing and Planner delay example. The preview explains where to sign in, request access or download Planner on the live site. It does not handle credentials or deliver an installer. The private preview is independent of Vercel. Production and the Planner preview branch remain unchanged. Leave the Vercel investigation paused until requested.

### 31 December 2026 - TBM capability check

Reviewed the existing workflow in `docs/WORK_SEQUENCES.md` on main. An activity can drive both machine position and visual excavation along the alignment. The sequence holds the machine between drives. The setup alone does not generate a lining or turn the cutterhead. A proposed example remains exploratory. No Planner project, homepage or deployment changes. The earlier website build investigation stays paused.

### 31 December 2026 - Twin drive concept review

Deployed an owner-only concept for a fictional twin-bore scheme. Cloud Chrome verified the three camera views and the delayed delivery. A one-hour slip used 30 minutes of float and held the first drive for 30 minutes while the second advanced. Playback updates schedule, chainage and segment count over generated stills. Planner itself, existing models and the company website were untouched. For a native trial, check both machine assets, the lining geometry and the separate drive activities before animating delivery and assembly.

### 31 December 2026 - Public sources for twin drives

Feasibility review only. Published notices support separate drive checkpoints, six segments per ring and a logistics tunnel. For a site-specific study, replace the fictional underground train with multi-service vehicles and show outbound spoil separately. Keep interpolated chainages, shift timings and hypothetical delays clearly identified. Use original geometry and check licences before reusing any mapping. Next step if commissioned is a dated source register for each bore. No model, preview or deployment changed.

### 31 December 2026 - Twin drive handover

The independent Euston Tunnel study is paused until the next desktop session. The fictional preview remains separate. No native model was started. On resumption, check the existing Edge tab and 3D tools, then use a separate editable Planner project for the two drives, ring installation and logistics. Use public sources only and identify assumptions.

### 31 December 2026 - Work sequence timing check

Reviewed main at `21fcf49` in isolation. All 136 selected frontend checks and 16 backend checks passed. A four-metre synthetic drive at one metre per hour held from 09:00 to 10:00. A single 08:00-13:00 window interpolated to 1.6 m at restart, while separate productive intervals gave 1.0 m. Use separate advance windows until event timing drives the sampler. Check the machine and excavation face together after a reverse seek in the live editor. No live project, code or release changes.

### 1 January 2027 - Programme performance and quantity traceability

Reviewed main at `21fcf49`. Review time, quantities and cost together. For each work package, trace the planned quantity by period and the installed and accepted quantities back to the object or location, measurement basis, date, activity and cost code. Keep actual cost independent of earned value. Geometry and animation alone cannot establish accepted output. The standard earthworks generator uses one item for each bulk excavation and backfill activity. The IFC bill refresh covers counts and consistent areas. Check measured cubic volumes separately.

In an isolated two-package test, equal and opposite quantity variances cancelled in aggregate SPI and CPI while one package still governed the finish. The test supplied physical percentages and completed quantities separately. Next, verify a single item through measurement, acceptance, credit, cost and forecast, then repeat with an earthworks parcel. No live project or application changes.

### 1 January 2027 - Lining work package concept

A separate interactive mockup linked two drives, 40 illustrative rings and 240 individually identified segments. It distinguishes installed quantities from inspections and credits earned value once for a complete accepted ring. An early inspection scenario changes earned value and the shared forecast while leaving incurred cost and installed volume unchanged. The reset restores the hold. Checked every segment ID, responsive layouts, both themes and the scenario in local Chromium. This is a design reference only. No native Planner feature, project or release changed.

### 1 January 2027 - Pause before native modelling

Pause the illustrations. The previous mockup used invented segment times and cost splits. Do not use them as project evidence. Keep schedule dates at the level supported by the programme, quantities at the measured scope, and actuals at the cost code and period of the source. A model link alone does not establish a transaction or a timestamp.

When resumed, check the existing Planner session and saved projects first. Begin with the editable model and test one real object-to-activity and quantity link in Planner before deciding what views or features are needed. No native project work or deployment during this pause.

### 1 January 2027 - Public tunnel evidence and model inputs

Prepared a source register and a structured dataset for a future twin-bore Planner project. Public production totals, forecast windows, preliminary rail levels and secondary progress readings are separate. Lining section, per-bore ring allocation, mass by type and cost periods need validation. On main 21fcf49 the draft bill can estimate missing quantities from duration. Keep estimates out of measured progress. Next inspect a segment GlobalId and its parent ring, then test a work-package link against the actual quantity source. No native project edits, import or release.

### 1 January 2027 - Lining model availability

No reusable lining source was identified in the available file inventory or the main 21fcf49 repository tree. The earlier twin-drive demonstration is illustrative. Live Planner storage was not checked. Start with one full ring from an existing editable model if available, otherwise use a clearly identified demonstration ring. Verify individual identity, quantity units and link persistence before repeating geometry. No model authored or imported.

### 1 January 2027 - Parametric tunnel lining generator 0.1.0

Built and packaged the offline generator, IFC4 examples, editable parameter sets, quantity registers and a local integration patch for main 21fcf49. Each piece is a proxy with a stable project, bore, ring and slot identity. Rings and bores are groups. Only design quantities are calculated. Straight local axes, sample dimensions and simplified joints limit engineering use.

All five example files passed independent IFC schema and geometry checks. The real 4D loader and worker in a local Chromium harness returned 18 selectable pieces for three rings and 12 for an edited tapered twin test. Property sets and IDs survived the loader. No live import, backend save, full app build or deployment. Next check a disposable project save, reopen, select and link a piece before scaling the run.

The HTML authors the design, the IFC carries the selectable objects and the register preserves their calculated quantities. A single work package can cover many rings. Verify installed or accepted counts separately and reconcile actual costs at their recorded level. No project action was taken in the follow-up review.

### 1 January 2027 - Linked twin bore pilot on main 21fcf49

Separated two illustrative lining packages from two independent rate scenarios. The IFC4 planning snapshot carries four undated activities, one scenario calendar and 36 model links. Model volumes stay distinct from accepted quantities and costs. No prices or progress were assigned.

IFC validation passed. Local Chromium resolved all piece IDs, properties and links. Local import with SQLite adapters retained both sets of 18 links after reopen and blocked a duplicate. The event simulator reproduced the reference, interruption and recovery cases with the restored calendars. No hosted write or deployment. Next verify an isolated project import, reopen and simulator replay in the target build.

### 1 January 2027 - Planner pilot readiness from main 21fcf49

Paused demonstration work to focus on everyday Planner use. Protect the saved file until a replacement commits, finish restoring before accepting IFC imports, discard stale scan results and scope the project picker to the signed-in account. A versioned list avoided 42 extra requests in a warm model test. A generated 1,200-activity P6 import fell from 4.93 to 2.38 seconds median with matching relationships and lags. Resource reports now avoid unused calculations. Checks also caught variance lost on rename and direct edits to archive containers.

Local candidate only. Production build passed after raising the build heap limit. PostgreSQL, frontend and desktop suites passed 1,780 tests with 14 skips for unavailable external fixtures and storage. Six Chromium suites passed with software rendering. A private patch and bundle reproduced the tested tree. Implementation publication is pending approval. No hosted changes. Next rehearse sign-in, P6 and IFC import, storage interruption, save, reopen and export on a disposable hosted project and representative hardware. Check large 4D bundles and successful replacement bindings before rollout.

### 1 January 2027 - Planner web pilot changes deployed to main

The previous publication hold is resolved. The owner requested a production push. Commit af94100 promoted the tested application from 21fcf49. The first GitHub run exposed a PostgreSQL tool mismatch in the legacy backup test. The runner's newer restore client issued SET transaction_timeout against PostgreSQL 16. Commit 176a00f pins the backend job to Ubuntu 24.04 and the version 16 client directory. The application tree is unchanged between those two commits. Preview and the Windows installer remain unchanged.

Vercel completed production deployment. GitHub run 53173917657 passed the legacy restore, 1,250 backend tests, 519 frontend tests, 11 desktop configuration tests and six browser suites. Fourteen external-data checks were skipped. Verified the public homepage in cloud Chrome, the new entry script with the recovery message and the expected 401 JSON from an anonymous project list request. No signed-in customer project was opened. Next rehearse P6 and IFC import, save, reopen, replacement and export in a disposable project before pilot invitations.

### 1 January 2027 - Fort Tower homepage sequence on main c52b2b1

Replaced the Riverside scenario in the Software section with the supplied Fort Tower Level 11 five-day sequence. The web copy retains 35 seconds, 840 frames and 1920 × 1080 resolution at 24 fps. H.264 compression reduced it from 50.6 MB to 7.2 MB. Native controls allow pause, seeking and fullscreen. The silent loop starts in view and pauses offscreen. Visitors using reduced motion or browser data saving can press play. The poster comes from the sequence.

The production build and GitHub run 53176295216 passed. Local Chromium covered 320, 390, 768 and 1440 px widths, deferred loading, seeking, looping and manual pause. Cloud Chrome confirmed actual playback via Software after refreshing the old homepage tab. Vercel served the tested media byte for byte and HTTP 206 for a range request. No project, preview or installer changes. Future changes to this sequence should preserve the full frame and update the poster and accessible description together.
