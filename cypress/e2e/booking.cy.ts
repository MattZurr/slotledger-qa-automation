it('creates a booking with the selected room, date and times', () => {
  cy.visit('/');
  cy.contains('h2', 'Book a room').should('be.visible');
  cy.get('#roomId').select('Room A');
  cy.get('#roomId').should('have.value', '1');
  cy.contains('button', 'Create booking').should('be.enabled');

  cy.get('[name="date"]').type('2026-10-20');
  cy.get('[name="startTime"]').type('10:00');
  cy.get('[name="endTime"]').type('12:00');

  cy.get('[name="startTime"]').should('have.value', '10:00');
  cy.get('[name="date"]').should('have.value', '2026-10-20');
  cy.get('[name="endTime"]').should('have.value', '12:00');
  cy.window().then((win) => {
    cy.spy(win.localStorage, 'setItem').as('saveBooking');
  });
  cy.get('#create-booking').click();

  cy.get('#booking-list li')
    .should('have.length', 1)
    .and('be.visible')
    .and('contain.text', 'Room A')
    .and('contain.text', '2026-10-20')
    .and('contain.text', '10:00 – 12:00');

  cy.get('@saveBooking').should('have.been.calledWith', 'slotledger.bookings');

  cy.window().then((win) => {
    const storedBookings = win.localStorage.getItem('slotledger.bookings');
    if (storedBookings === null) {
      throw new Error('There is no saved booking');
    }
    const bookings = JSON.parse(storedBookings);
    expect(bookings).to.be.an('array');
    expect(bookings).to.have.length(1);
    expect(bookings[0]).to.include({
      roomId: 1,
      date: '2026-10-20',
      startTime: '10:00',
      endTime: '12:00',
    });
  });
  cy.reload();
  cy.get('#booking-list li')
    .should('have.length', 1)
    .and('be.visible')
    .and('contain.text', 'Room A')
    .and('contain.text', '2026-10-20')
    .and('contain.text', '10:00 – 12:00');
});

it('declines a booking with end time earlier than start time', () => {
  cy.visit('/');
  cy.contains('h2', 'Book a room').should('be.visible');
  cy.get('#roomId').select('Room A');
  cy.get('#roomId').should('have.value', '1');
  cy.contains('button', 'Create booking').should('be.enabled');

  cy.get('[name="date"]').type('2026-10-20');
  cy.get('[name="startTime"]').type('12:00');
  cy.get('[name="endTime"]').type('11:00');
  cy.window().then((win) => {
    cy.spy(win.localStorage, 'setItem').as('saveBooking');
  });
  cy.get('#create-booking').click();

  cy.get('#booking-message').should('be.visible');
  cy.get('#booking-message').should(
    'contain.text',
    'Choose an end time later than the start time on the same day.',
  );
  cy.get('#booking-list li').should('have.length', 0);

  cy.get('@saveBooking').should(
    'not.have.been.calledWith',
    'slotledger.bookings',
  );
});

it('rejects overlapping bookings', () => {
  cy.visit('/');
  cy.contains('h2', 'Book a room').should('be.visible');
  cy.get('#roomId').select('Room A');
  cy.get('#roomId').should('have.value', '1');
  cy.contains('button', 'Create booking').should('be.enabled');

  cy.get('[name="date"]').type('2026-10-20');
  cy.get('[name="startTime"]').type('10:00');
  cy.get('[name="endTime"]').type('12:00');
  cy.get('#create-booking').click();

  cy.get('#booking-list li')
    .should('have.length', 1)
    .and('be.visible')
    .and('contain.text', 'Room A')
    .and('contain.text', '2026-10-20')
    .and('contain.text', '10:00 – 12:00');

  cy.get('[name="date"]').type('2026-10-20');
  cy.get('[name="startTime"]').type('11:30');
  cy.get('[name="endTime"]').type('13:30');
  cy.get('#create-booking').click();

  cy.get('#booking-message')
    .should('be.visible')
    .should(
      'contain.text',
      'This room is already booked for the selected time.',
    );
  cy.get('#booking-list li')
    .should('have.length', 1)
    .and('be.visible')
    .and('contain.text', 'Room A')
    .and('contain.text', '2026-10-20')
    .and('contain.text', '10:00 – 12:00');
});

const storedBookings = [
  {
    id: 1,
    roomId: 1,
    userId: 1,
    date: '2026-10-20',
    startTime: '10:00',
    endTime: '12:00',
    createdAt: '2024-06-01T08:00:00Z',
  },
];
const bookings = JSON.stringify(storedBookings);

it('keeps existing booking when saving fails', () => {
  cy.visit('/', {
    onBeforeLoad(win) {
      win.localStorage.setItem('slotledger.bookings', bookings);
      cy.stub(win.localStorage, 'setItem')
        .as('bookingCheck')
        .throws(new Error('Simulated storage write failure'));
    },
  });
  cy.get('#booking-list li')
    .should('have.length', 1)
    .and('be.visible')
    .and('contain.text', 'Room A')
    .and('contain.text', '2026-10-20')
    .and('contain.text', '10:00 – 12:00');

  cy.get('#roomId').select('Room A');
  cy.get('#roomId').should('have.value', '1');
  cy.contains('button', 'Create booking').should('be.enabled');
  cy.get('[name="date"]').type('2026-10-20');
  cy.get('[name="startTime"]').type('13:00');
  cy.get('[name="endTime"]').type('14:00');
  cy.get('#create-booking').click();

  cy.get('#booking-message').should('be.visible');
  cy.get('#booking-message').should(
    'contain.text',
    'Booking could not be saved. Your stored data has not been changed.',
  );
  cy.get('#booking-list li').should('have.length', 1);

  cy.window().then((win) => {
    const rawBookings = win.localStorage.getItem('slotledger.bookings');
    if (rawBookings === null) {
      throw new Error('There is no saved booking');
    }
    expect(rawBookings).to.equal(bookings);
  });
  cy.get('@bookingCheck').should('have.been.calledWith', 'slotledger.bookings');
});
