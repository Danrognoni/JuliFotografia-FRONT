import { Component, OnDestroy, afterNextRender, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { MotionService } from './services/motion.service';
import { CustomCursorComponent } from './components/custom-cursor/custom-cursor.component';

@Component({
  imports: [RouterOutlet, CustomCursorComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnDestroy {
  protected readonly title = signal('Julieta Marateo');
  private readonly motionService = inject(MotionService);
  private readonly router = inject(Router);
  private navSub?: Subscription;

  constructor() {
    afterNextRender(() => {
      this.motionService.init();
      this.navSub = this.router.events
        .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
        .subscribe(() => {
          setTimeout(() => this.motionService.refresh(), 160);
        });
    });
  }

  ngOnDestroy(): void {
    this.navSub?.unsubscribe();
    this.motionService.destroy();
  }
}
