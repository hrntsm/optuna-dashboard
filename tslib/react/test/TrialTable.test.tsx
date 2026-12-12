import * as Optuna from "@optuna/types"
import { render, screen } from "@testing-library/react"
import React from "react"
import { describe, expect, test } from "vitest"
import { TrialTable } from "../src/components/TrialTable"

describe("TrialTable Tests", async () => {
  const setup = ({
    study,
    dataTestId,
  }: { study: Optuna.Study; dataTestId: string }) => {
    const Wrapper = ({
      dataTestId,
      children,
    }: {
      dataTestId: string
      children: React.ReactNode
    }) => <div data-testid={dataTestId}>{children}</div>
    return render(
      <Wrapper dataTestId={dataTestId}>
        <TrialTable study={study} />
      </Wrapper>
    )
  }

  test("aligns constraints by name and uses indices for legacy trials", () => {
    const study = window.mockStudies[0]
    const trial = study.trials[0]
    const trials = [
      { ...trial, constraint_names: ["x", "y"], constraints: [1, -2] },
      { ...trial, constraint_names: ["y", "x"], constraints: [0, -3] },
      { ...trial, constraints: [4] },
      { ...trial, constraints: [] },
    ].map((t, number) => ({ ...t, number }))
    render(<TrialTable study={{ ...study, trials }} />)

    const values = (name: string) => {
      const header = screen.getByRole("columnheader", {
        name: new RegExp(`^Constraint ${name}`),
      }) as HTMLTableCellElement
      return screen
        .getAllByRole("row")
        .slice(1)
        .map((row) => row.children[header.cellIndex].textContent)
    }
    expect(values("x")).toEqual(["1", "-3", "", ""])
    expect(values("y")).toEqual(["-2", "0", "", ""])
    expect(values("0")).toEqual(["", "", "4", ""])
  })

  for (const study of window.mockStudies) {
    test(`TrialTable (study name: ${study.name})`, () => {
      setup({ study, dataTestId: `trial-table-${study.id}` })
      expect(screen.getByTestId(`trial-table-${study.id}`)).toBeInTheDocument()
    })
  }
})
