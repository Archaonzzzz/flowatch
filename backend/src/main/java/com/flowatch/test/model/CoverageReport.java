package com.flowatch.test.model;

public class CoverageReport {
    private double lines;
    private double branches;
    private double functions;
    private double statements;

    public CoverageReport() {}

    public CoverageReport(double lines, double branches, double functions, double statements) {
        this.lines = lines;
        this.branches = branches;
        this.functions = functions;
        this.statements = statements;
    }

    // Getters & Setters
    public double getLines() { return lines; }
    public void setLines(double lines) { this.lines = lines; }

    public double getBranches() { return branches; }
    public void setBranches(double branches) { this.branches = branches; }

    public double getFunctions() { return functions; }
    public void setFunctions(double functions) { this.functions = functions; }

    public double getStatements() { return statements; }
    public void setStatements(double statements) { this.statements = statements; }
}
