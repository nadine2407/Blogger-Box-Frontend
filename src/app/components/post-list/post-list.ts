import { Component, OnInit, OnDestroy } from '@angular/core';
import { Observable, BehaviorSubject, combineLatest, switchMap, debounceTime, distinctUntilChanged, startWith } from 'rxjs';
import { Post } from '../../data/post';
import { Category } from '../../data/category';
import { PostService } from '../../services/post.service';
import { CategoryService } from '../../services/category.service';

@Component({
  selector: 'app-post-list',
  standalone: false,
  templateUrl: './post-list.html',
  styleUrls: ['./post-list.css']
})
export class PostList implements OnInit {
  posts$!: Observable<Post[]>;
  categories: Category[] = [];

  private categoryId$ = new BehaviorSubject<string | undefined>(undefined);
  private search$ = new BehaviorSubject<string>('');

  selectedCategoryId: string | undefined = undefined;
  searchValue = '';

  constructor(
    private postService: PostService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.posts$ = combineLatest([
      this.categoryId$,
      this.search$.pipe(debounceTime(350), distinctUntilChanged(), startWith(''))
    ]).pipe(
      switchMap(([categoryId, search]) =>
        this.postService.getAllPosts(categoryId, search || undefined)
      )
    );

    this.categoryService.getAllCategories().subscribe(cats => {
      this.categories = cats;
    });
  }

  selectCategory(id?: string): void {
    this.selectedCategoryId = id;
    this.categoryId$.next(id);
  }

  onSearch(value: string): void {
    this.searchValue = value;
    this.search$.next(value);
  }
}
