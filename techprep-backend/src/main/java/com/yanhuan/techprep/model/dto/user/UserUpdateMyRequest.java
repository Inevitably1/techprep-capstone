package com.yanhuan.techprep.model.dto.user;

import java.io.Serializable;
import lombok.Data;

@Data
public class UserUpdateMyRequest implements Serializable {

    /**
     * User nickname
     */
    private String userName;

    /**
     * User avatar
     */
    private String userAvatar;

    /**
     * Profile
     */
    private String userProfile;

    private static final long serialVersionUID = 1L;
}