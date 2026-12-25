import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { mockFetch } from "../../../test/mockFetch";
import AddressFields from "./AddressFields";

test("changing the province also sends its first city to the form", async () => {
  // Arrange: a fake server and a fake form that saves what it receives
  mockFetch(async () =>
    Response.json({
      provinces: ["Alberta", "Saskatchewan"],
      citiesByProvince: {
        Alberta: ["Calgary", "Edmonton"],
        Saskatchewan: ["Regina", "Saskatoon"],
      },
    }),
  );
  const user = userEvent.setup();
  const form: Record<string, string> = {
    province: "Saskatchewan",
    city: "Saskatoon",
  };
  render(
    <AddressFields
      client_province="Saskatchewan"
      client_city="Saskatoon"
      client_country="Canada"
      onChange={(e) => {
        form[e.target.name] = e.target.value;
      }}
    />,
  );

  await screen.findByText("Saskatoon"); // wait until the cities are loaded

  // Act: open the province list and pick Alberta
  await user.click(screen.getByRole("combobox", { name: /province/i }));
  await user.click(screen.getByRole("option", { name: "Alberta" }));

  // Assert
  // 1. the city box on the screen shows "Calgary"
  expect(screen.getByRole("combobox", { name: /city/i })).toHaveTextContent(
    "Calgary",
  );
  // 2. the form has Alberta and Calgary
  expect(form).toEqual({
    province: "Alberta",
    city: "Calgary",
  });
});
