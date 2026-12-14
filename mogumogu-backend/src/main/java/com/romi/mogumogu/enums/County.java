package com.romi.mogumogu.enums;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public enum County {
    TAIPEI("臺北市"),
    TAICHUNG("臺中市"),
    KEELUNG("基隆市"),
    TAINAN("臺南市"),
    KAOHSIUNG("高雄市"),
    NEW_TAIPEI("新北市"),
    YILAN("宜蘭縣"),
    TAOYUAN("桃園市"),
    CHIAYI_CITY("嘉義市"),
    HSINCHU_COUNTY("新竹縣"),
    MIAOLI("苗栗縣"),
    NANTOU("南投縣"),
    CHANGHUA("彰化縣"),
    HSINCHU_CITY("新竹市"),
    YUNLIN("雲林縣"),
    CHIAYI_COUNTY("嘉義縣"),
    PINGTUNG("屏東縣"),
    HUALIEN("花蓮縣"),
    TAITUNG("臺東縣"),
    KINMEN("金門縣"),
    PENGHU("澎湖縣"),
    LIENCHIANG("連江縣");

    private final String displayName;

    County(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    public static County fromDisplayName(String displayName) {
        for (County county : values()) {
            if (county.displayName.equals(displayName)) {
                return county;
            }
        }

        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "無效的縣市名稱");
    }
}