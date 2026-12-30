import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EventFlowLogo } from "@/components/shared/eventflow-logo";

describe("base UI components", () => {
  it("renders EventFlowLogo", () => {
    render(<EventFlowLogo />);
    expect(screen.getByText(/Event/)).toBeInTheDocument();
    expect(screen.getByText(/Flow/)).toBeInTheDocument();
  });

  it("renders Button with accessible label", () => {
    render(<Button>Check health</Button>);
    expect(screen.getByRole("button", { name: "Check health" })).toBeInTheDocument();
  });

  it("renders Badge text", () => {
    render(<Badge variant="success">Connected</Badge>);
    expect(screen.getByText("Connected")).toBeInTheDocument();
  });
});
