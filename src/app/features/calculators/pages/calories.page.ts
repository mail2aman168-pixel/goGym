import { Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ActivityLevel, Sex } from '../../../core/models';
import { ProfileService } from '../../../core/services/profile.service';
import { ToastService } from '../../../core/services/toast.service';
import { ACTIVITY_LEVELS, CALORIE_GOALS, CalorieGoal, bmrMifflin, calorieTarget, tdee } from '../../../core/utils/fitness-math';
import { CalcInfoComponent, formState, relatedCalcs } from '../calc-kit';
import { PersonFieldsComponent, personControls, personPatch, prefillPerson } from '../person-fields.component';

interface CalForm {
  sex: Sex | null;
  age: number | null;
  height: number | null;
  weight: number | null;
  activity: ActivityLevel;
  goal: CalorieGoal;
}

@Component({
  selector: 'gg-calories-page',
  imports: [ReactiveFormsModule, RouterLink, PersonFieldsComponent, CalcInfoComponent],
  styleUrl: '../calc.scss',
  template: `
    <header class="mb-4">
      <h1 class="calc-title fw-black mb-2">Daily calorie calculator</h1>
      <p class="text-2 measure mb-0">Turn your maintenance calories into a daily target for losing fat, maintaining, or gaining muscle — at a pace you can actually sustain.</p>
    </header>

    <div class="row g-4">
      <div class="col-md-5">
        <form class="gg-card" [formGroup]="form" novalidate>
          <gg-person-fields [form]="form" [state]="state()" idp="cal" />
          <div class="mb-3">
            <label class="form-label" for="cal-activity">Activity level</label>
            <select id="cal-activity" class="form-select" formControlName="activity">
              @for (a of levels; track a.id) { <option [value]="a.id">{{ a.label }} — {{ a.description }}</option> }
            </select>
          </div>
          <div class="mb-3">
            <label class="form-label" for="cal-goal">Goal</label>
            <select id="cal-goal" class="form-select" formControlName="goal">
              @for (g of goals; track g.id) { <option [value]="g.id">{{ g.label }}</option> }
            </select>
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-ghost btn-sm" (click)="prefill()"><i class="bi bi-person me-1" aria-hidden="true"></i>Use my profile</button>
            <button type="button" class="btn btn-ghost btn-sm" (click)="save()" [disabled]="!state().valid"><i class="bi bi-save me-1" aria-hidden="true"></i>Save to profile</button>
          </div>
        </form>
      </div>

      <div class="col-md-7">
        <section class="result" aria-live="polite" aria-label="Calorie target result">
          @if (result(); as r) {
            <div class="text-label mb-1">Daily calorie target</div>
            <div class="big mb-3">{{ r.target.toLocaleString() }}<small>kcal/day</small></div>
            @if (r.floored) {
              <div class="alert alert-warning small py-2" role="alert">
                <i class="bi bi-exclamation-triangle me-1" aria-hidden="true"></i>
                The full deficit would put you below {{ r.floor.toLocaleString() }} kcal, so we've capped it there. Going lower should only happen under medical supervision — consider a slower rate.
              </div>
            }
            <p class="text-2">{{ r.explanation }}</p>
            <div class="row g-2 mb-4">
              <div class="col-4"><div class="mini"><div class="text-label">Maintenance</div><div class="v">{{ r.tdee.toLocaleString() }}</div></div></div>
              <div class="col-4"><div class="mini"><div class="text-label">Daily change</div><div class="v">{{ r.diff > 0 ? '+' : '' }}{{ r.diff }}</div></div></div>
              <div class="col-4"><div class="mini"><div class="text-label">In 8 weeks</div><div class="v">{{ r.eightWeeks > 0 ? '+' : '' }}{{ r.eightWeeks }} kg</div></div></div>
            </div>
            <h2 class="h6 fw-bold">All goals at a glance</h2>
            <table class="table table-calc mb-3">
              <tbody>
                @for (g of r.all; track g.id) {
                  <tr [class.on]="g.id === state().value.goal"><td>{{ g.label }}</td><td class="text-end tabular">{{ g.kcal.toLocaleString() }} kcal</td></tr>
                }
              </tbody>
            </table>
            <a routerLink="/calculators/macros" [queryParams]="{ calories: r.target }" class="btn btn-primary btn-sm">Split into macros <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></a>
          } @else {
            <div class="placeholder-result"><div><i class="bi bi-bullseye fs-1 d-block mb-2" aria-hidden="true"></i>Fill in your details and pick a goal.</div></div>
          }
        </section>
      </div>
    </div>

    <gg-calc-info class="d-block mt-4"
      formula="Target = TDEE + goal adjustment (−750 to +500 kcal). ~7,700 kcal ≈ 1 kg of body fat. Floors: 1,500 kcal (men), 1,200 kcal (women)."
      [limitations]="['Weight change is never perfectly linear — water, glycogen and digestion cause day-to-day swings.', 'Your TDEE falls slightly as you lose weight; recalculate every 4–6 weeks.', 'Not suitable for pregnancy, breastfeeding, eating disorders or medical diets.']"
      [related]="related" />
  `,
})
export class CaloriesPage {
  private readonly fb = inject(FormBuilder);
  private readonly profile = inject(ProfileService);
  private readonly toast = inject(ToastService);
  protected readonly levels = ACTIVITY_LEVELS;
  protected readonly goals = CALORIE_GOALS;

  protected readonly form = this.fb.nonNullable.group({
    ...personControls(this.fb),
    activity: this.fb.nonNullable.control<ActivityLevel>(this.profile.profile().activityLevel, Validators.required),
    goal: this.fb.nonNullable.control<CalorieGoal>(this.defaultGoal(), Validators.required),
  });
  protected readonly state = formState<CalForm>(this.form);
  protected readonly related = relatedCalcs('tdee', 'macros', 'protein');

  protected readonly result = computed(() => {
    const { value: v, valid } = this.state();
    if (!valid) return null;
    const t = tdee(bmrMifflin(v.sex!, v.weight!, v.height!, v.age!), v.activity);
    const { target, floored } = calorieTarget(t, v.goal, v.sex!);
    const diff = target - t;
    const goal = CALORIE_GOALS.find((g) => g.id === v.goal)!;
    const explanation =
      goal.delta < 0
        ? `A ${Math.abs(diff)} kcal daily deficit should lead to roughly ${Math.abs(Math.round(((diff * 7) / 7700) * 100) / 100)} kg of fat loss per week. Keep protein high and keep lifting so most of what you lose is fat.`
        : goal.delta > 0
          ? `A ${diff} kcal surplus supports lean muscle gain alongside progressive training. Expect roughly ${goal.weeklyKg} kg per week — faster gain is mostly fat.`
          : 'Eating at maintenance keeps your weight steady — ideal for recomposition, performance phases or a diet break.';
    return {
      target,
      floored,
      floor: v.sex === 'male' ? 1500 : 1200,
      tdee: t,
      diff,
      eightWeeks: Math.round(((diff * 56) / 7700) * 10) / 10,
      explanation,
      all: CALORIE_GOALS.map((g) => ({ ...g, kcal: calorieTarget(t, g.id, v.sex!).target })),
    };
  });

  private defaultGoal(): CalorieGoal {
    const g = this.profile.profile().goal;
    return g === 'fat-loss' ? 'lose' : g === 'muscle-gain' ? 'gain' : 'maintain';
  }

  protected prefill(): void {
    const p = this.profile.profile();
    prefillPerson(this.form, p);
    this.form.patchValue({ activity: p.activityLevel, goal: this.defaultGoal() });
  }

  protected save(): void {
    const v = this.state().value;
    this.profile.update({ ...personPatch(v), activityLevel: v.activity });
    this.toast.success('Your details were saved to your profile');
  }
}
