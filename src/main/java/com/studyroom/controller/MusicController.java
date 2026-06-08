package com.studyroom.controller;
import com.studyroom.dto.ApiResponse;
import org.springframework.web.bind.annotation.*;
import java.io.File;
import java.util.*;

@RestController
@RequestMapping("/api/music")
public class MusicController {
    @GetMapping("/list")
    public ApiResponse<List<Map<String,String>>> list() {
        List<Map<String,String>> songs = new ArrayList<>();
        String musicDir = System.getProperty("user.dir") + "/src/main/resources/static/Music";
        File dir = new File(musicDir);
        if (dir.exists() && dir.isDirectory()) {
            File[] files = dir.listFiles((d, name) -> name.toLowerCase().endsWith(".mp3"));
            if (files != null) {
                for (File f : files) {
                    Map<String,String> song = new HashMap<>();
                    song.put("name", f.getName().replace(".mp3",""));
                    song.put("src", "/Music/" + f.getName());
                    songs.add(song);
                }
            }
        }
        return ApiResponse.success(songs);
    }
}
