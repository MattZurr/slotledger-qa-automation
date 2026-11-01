import type { Locator, Page } from "@playwright/test";

export class BookingPage {
    page: Page;
    heading: Locator;
    roomSelect: Locator;
    dateInput: Locator;
    startTimeInput: Locator;
    endTimeInput: Locator;
    createBookingButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.heading = this.page.getByRole("heading", { name: "Book a room" });
        this.roomSelect = this.page.getByLabel("Room", { exact: true });
        this.dateInput = this.page.getByLabel("Date", { exact: true });
        this.startTimeInput = this.page.getByLabel("Start time", { exact: true });
        this.endTimeInput = this.page.getByLabel("End time", { exact: true });
        this.createBookingButton = this.page.getByRole("button", { name: "Create booking" });
    }

    async goto() {
        await this.page.goto("./");
    }

    async fillForm(roomLabel: string, date: string, startTime: string, endTime: string) {
        await this.roomSelect.selectOption({ label: roomLabel});
        await this.dateInput.fill(date);
        await this.startTimeInput.fill(startTime);
        await this.endTimeInput.fill(endTime);
    }
}