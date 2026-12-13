import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomePage } from './home.page';
import { MENU_REPOSITORY } from '../../application/repositories/MenuRepositoryToken';
import { InMemoryMenuRepository } from '../../infrastructure/repositories/InMemoryMenuRepository';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;

  beforeEach(async () => {
    const menuRepository = new InMemoryMenuRepository();

    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        {
          provide: MENU_REPOSITORY,
          useValue: menuRepository,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
