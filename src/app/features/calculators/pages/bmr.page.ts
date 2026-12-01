import { Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Sex } from '../../../core/models';
import { ProfileService } from '../../../core/services/profile.service';
import { ToastService } from '../../../core/services/toast.service';
import { ACTIVITY_LEVELS, bmrKatch, bmrMifflin } from '../../../core/utils/fitness-math';
import { CalcInfoComponent, fieldError, formState, relatedCalcs } from '../calc-kit';
import { PersonFieldsComponent, personControls, personPatch, prefillPerson } from '../person-fields.component';

interface BmrForm {
  sex: Sex | null;
  age: number | null;
  height: number | null;
  weight: number | null;
  bodyFat: number | null;
}

@Component({
  selector: 'gg-bmr-page',
  imports: [ReactiveFormsModule, RouterLink, PersonFieldsComponent, CalcInfoComponent],
  styleUrl: '../calc.scss',
  template: `
    <header class="mb-4">
      <h1 class="calc-title fw-black mb-2">BMR calculator</h1>
      <p class="text-2 measure mb-0">Your Basal Metabolic Rate is the energy your body uses at complete rest — breathing, circulation, keeping you warm. It's the foundation of every calorie target.</p>
    </header>

    <div class="row g-4">
      <div class="col-md-5">
        <form class="gg-card" [formGroup]="form" novalidate>
          <gg-person-fields [form]="form" [state]="state()" idp="bmr" />
          <div class="mb-3">
            <label class="form-label" for="bmr-bf">Body fat % <span class="text-3 fw-normal">(optional)</span></label>
            <div class="input-group">
              <input id="bmr-bf" type="number" class="form-control" formControlName="bodyFat" [class.is-invalid]="bfErr()" aria-describedby="bmr-bf-help" />
              <span class="input-group-text">%</span>
            </div>
            @if (bfErr(); as e) { <div class="invalid-feedback d-block">{{ e }}</div> }
            <div class="form-text" id="bmr-bf-help">Adds the Katch–McArdle estimate. <a routerLink="/calculators/body-fat">Estimate body fat</a></div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-ghost btn-sm" (click)="prefill()"><i class="bi bi-person me-1" aria-hidden="true"></i>Use my profile</button>
            <button type="button" class="btn btn-ghost btn-sm" (click)="save()" [disabled]="!state().valid"><i class="bi bi-save me-1" aria-hidden="true"></i>Save to profile</button>
          </div>
        </form>
      </div>

      <div class="col-md-7">
        <section class="result" aria-live="polite" aria-label="BMR result">
          @if (result(); as r) {
            <div class="text-label mb-1">Your BMR (Mifflin–St Jeor)</div>
            <div class="big mb-3">{{ r.mifflin.toLocaleString() }}<small>kcal/day</small></div>
            <p class="text-2">
              Even if you stayed in bed all day, your body would burn roughly this many calories. Eating consistently below your BMR is
              rarely a good idea — it makes training, recovery and sticking to a plan much harder.
            </p>
            <div class="row g-2 mb-3">
              <div class="col-6"><div class="mini"><div class="text-label">Per hour</div><div class="v">{{ r.perHour }} kcal</div></div></div>
              <div class="col-6">
                <div class="mini">
                  <div class="text-label">Katch–McArdle</div>
                  <div class="v">{{ r.katch ? r.katch.toLocaleString() + ' kcal' : '—' }}</div>
                </div>
              </div>
            </div>
            <h2 class="h6 fw-bold mt-4">With daily activity</h2>
            <table class="table table-calc mb-3">
              <tbody>
                @for (a of r.levels; track a.id) {
                  <tr><td>{{ a.label }} <span class="text-3 small d-none d-sm-inline">· {{ a.description }}</span></td><td class="text-end tabular fw-semibold">{{ a.kcal.toLocaleString() }}</td></tr>
                }
              </tbody>
            </table>
            <a routerLink="/calculators/tdee" class="btn btn-primary btn-sm">Calculate my TDEE <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></a>
          } @else {
            <div class="placeholder-result"><div><i class="bi bi-fire fs-1 d-block mb-2" aria-hidden="true"></i>Fill in your details to see your resting calorie burn.</div></div>
          }
        </section>
      </div>
    </div>

    <gg-calc-info class="d-block mt-4"
      formula="Mifflin–St Jeor: 10 × weight(kg) + 6.25 × height(cm) − 5 × age + 5 (men) or − 161 (women). Katch–McArdle: 370 + 21.6 × lean body mass (kg)."
      [limitations]="['Population average — individual metabolism can differ by ±10% or more.', 'Very muscular or very high body-fat individuals are less accurately predicted; Katch–McArdle helps if you know your body fat.', 'Thyroid conditions and some medications change metabolic rate.']"
      [related]="related" />
  `,
})
export class BmrPage {
  private readonly fb = inject(FormBuilder);
  private readonly profile = inject(ProfileService);
  private readonly toast = inject(ToastService);

  protected readonly form = this.fb.nonNullable.group({
    ...personControls(this.fb),
    bodyFat: this.fb.nonNullable.control<number | null>(null, [Validators.min(3), Validators.max(60)]),
  });
  protected readonly state = formState<BmrForm>(this.form);
  protected readonly related = relatedCalcs('tdee', 'calories', 'body-fat');

  protected readonly result = computed(() => {
    const { value: v, valid } = this.state();
    if (!valid) return null;
    const mifflin = bmrMifflin(v.sex!, v.weight!, v.height!, v.age!);
    return {
      mifflin,
      perHour: Math.round(mifflin / 24),
      katch: v.bodyFat ? bmrKatch(v.weight!, v.bodyFat) : null,
      levels: ACTIVITY_LEVELS.map((a) => ({ ...a, kcal: Math.round(mifflin * a.factor) })),
    };
  });

  protected bfErr(): string | null {
    return fieldError(this.form.controls.bodyFat, 'Body fat', '%');
  }

  protected prefill(): void {
    prefillPerson(this.form, this.profile.profile());
  }

  protected save(): void {
    this.profile.update(personPatch(this.state().value));
    this.toast.success('Your details were saved to your profile');
  }
}
