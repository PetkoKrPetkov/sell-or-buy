import { Component, OnInit } from '@angular/core';
import { ErrorService } from './error.service';

@Component({
  selector: 'app-error',
  templateUrl: './error.component.html',
  styleUrls: ['./error.component.css'],
})
export class ErrorComponent implements OnInit {
  errorMsg = '';
  constructor(private errorService: ErrorService) {}

  ngOnInit(): void {
    this.errorService.apiError$.subscribe((err: any) => {
      console.log(err);
      this.errorMsg = err?.error?.message || err?.message || '';
      if(this.errorMsg && !err?.error?.message) {
        const errorMsgParts = this.errorMsg.split(':');
        this.errorMsg = errorMsgParts[errorMsgParts.length - 1].trim();
      }
    })
  }
}
