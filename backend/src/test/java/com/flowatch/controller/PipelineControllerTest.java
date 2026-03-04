package com.flowatch.controller;

import java.util.Arrays;
import java.util.List;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import org.junit.jupiter.api.Test;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.flowatch.auth.config.JwtUtil;  // TAMBAHKAN INI
import com.flowatch.model.PipelineStatus;
import com.flowatch.service.PipelineService;

@WebMvcTest(PipelineController.class)
class PipelineControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private PipelineService pipelineService;

    @MockBean  // TAMBAHKAN INI
    private JwtUtil jwtUtil;

    private static final String USER_ID = "demo-1";

    @Test
    void shouldReturnAllPipelines() throws Exception {
        List<PipelineStatus> pipelines = Arrays.asList(
                createPipeline("1", "flowatch-ci", "SUCCESS", "main"),
                createPipeline("2", "security-scan", "RUNNING", "develop")
        );

        when(pipelineService.getAllPipelines(anyString())).thenReturn(pipelines);

        mockMvc.perform(get("/api/v1/pipelines")
                        .header("X-User-Id", USER_ID))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].id", is("1")))
                .andExpect(jsonPath("$[0].name", is("flowatch-ci")))
                .andExpect(jsonPath("$[0].status", is("SUCCESS")));
    }

    @Test
    void shouldReturnPipelineById() throws Exception {
        PipelineStatus pipeline = createPipeline("1", "flowatch-ci", "SUCCESS", "main");

        when(pipelineService.getPipelineById(anyString(), anyString()))
                .thenReturn(pipeline);

        mockMvc.perform(get("/api/v1/pipelines/1")
                        .header("X-User-Id", USER_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is("1")))
                .andExpect(jsonPath("$.name", is("flowatch-ci")));
    }

    @Test
    void shouldReturnNotFoundForInvalidId() throws Exception {
        when(pipelineService.getPipelineById(anyString(), anyString()))
                .thenReturn(null);

        mockMvc.perform(get("/api/v1/pipelines/999")
                        .header("X-User-Id", USER_ID))
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldReturnHealthStatus() throws Exception {
        mockMvc.perform(get("/api/v1/pipelines/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("UP")))
                .andExpect(jsonPath("$.service", is("flowatch-backend")));
    }

    @Test
    void shouldTriggerNewPipeline() throws Exception {
        when(pipelineService.triggerPipeline(anyString(), anyString()))
                .thenReturn("abc123");

        mockMvc.perform(post("/api/v1/pipelines/trigger")
                        .header("X-User-Id", USER_ID)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"deploy-prod\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", is("abc123")))
                .andExpect(jsonPath("$.status", is("TRIGGERED")));
    }

    @Test
    void shouldReturnPipelineLogs() throws Exception {
        List<String> logs = Arrays.asList(
                "[10:00] Started",
                "[10:05] Success"
        );

        when(pipelineService.getPipelineLogs(anyString(), anyString()))
                .thenReturn(logs);

        mockMvc.perform(get("/api/v1/pipelines/1/logs")
                        .header("X-User-Id", USER_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));
    }

    private PipelineStatus createPipeline(String id, String name, String status, String branch) {
        PipelineStatus pipeline = new PipelineStatus();
        pipeline.setId(id);
        pipeline.setName(name);
        pipeline.setStatus(status);
        pipeline.setBranch(branch);
        return pipeline;
    }
}