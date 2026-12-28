import { Component } from '@angular/core';

import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-freedemo',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './freedemo.component.html',
  styleUrls: ['./freedemo.component.css']
})
export class FreedemoComponent {
  demoSessions = [
    {
      title: 'Java Full Stack Development',
      date: 'Aug 15, 2026',
      time: '10:00 AM - 12:00 PM',
      instructor: 'Shivraj',
      status: 'Upcoming'
    },
    {
      title: 'Angular & React Masterclass',
      date: 'Aug 18, 2026',
      time: '02:00 PM - 04:00 PM',
      instructor: 'Jane Doe',
      status: 'Upcoming'
    },
    {
      title: 'Spring Boot Microservices',
      date: 'Aug 22, 2026',
      time: '11:00 AM - 01:00 PM',
      instructor: 'John Smith',
      status: 'Upcoming'
    }
  ];
}
