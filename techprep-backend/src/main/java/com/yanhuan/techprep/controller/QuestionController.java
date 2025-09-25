package com.yanhuan.techprep.controller;

import cn.hutool.json.JSONUtil;
import com.yanhuan.techprep.annotation.AuthCheck;
import com.yanhuan.techprep.common.BaseResponse;
import com.yanhuan.techprep.common.DeleteRequest;
import com.yanhuan.techprep.constant.UserConstant;
import com.yanhuan.techprep.model.dto.question.QuestionAddRequest;
import com.yanhuan.techprep.model.dto.question.QuestionEditRequest;
import com.yanhuan.techprep.model.dto.question.QuestionQueryRequest;
import com.yanhuan.techprep.model.dto.question.QuestionUpdateRequest;
import com.yanhuan.techprep.model.entity.Question;
import com.yanhuan.techprep.model.vo.QuestionVO;
import com.yanhuan.techprep.service.QuestionService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import javax.servlet.http.HttpServletRequest;
import java.util.List;

/**
 * Question Controller
 * Handles question-related operations with CRUD functionality
 */
@RestController
@RequestMapping("/question")
@Slf4j
public class QuestionController extends BaseController<
        Question,
        QuestionAddRequest,
        QuestionUpdateRequest,
        QuestionEditRequest,
        QuestionQueryRequest,
        QuestionVO,
        QuestionService
> {

    @Resource
    private QuestionService questionService;

    @Override
    protected QuestionService getService() {
        return questionService;
    }

    @Override
    protected Class<Question> getEntityClass() {
        return Question.class;
    }

    /**
     * Override to handle tags conversion from List<String> to JSON string
     */
    @Override
    protected Question convertAddRequest(QuestionAddRequest questionAddRequest) {
        Question question = new Question();
        BeanUtils.copyProperties(questionAddRequest, question);

        // Handle tags conversion
        List<String> tags = questionAddRequest.getTags();
        if (tags != null) {
            question.setTags(JSONUtil.toJsonStr(tags));
        }

        return question;
    }

    /**
     * Override to handle tags conversion from List<String> to JSON string
     */
    @Override
    protected Question convertUpdateRequest(QuestionUpdateRequest questionUpdateRequest) {
        Question question = new Question();
        BeanUtils.copyProperties(questionUpdateRequest, question);

        // Handle tags conversion
        List<String> tags = questionUpdateRequest.getTags();
        if (tags != null) {
            question.setTags(JSONUtil.toJsonStr(tags));
        }

        return question;
    }

    /**
     * Override to handle tags conversion from List<String> to JSON string
     */
    @Override
    protected Question convertEditRequest(QuestionEditRequest questionEditRequest) {
        Question question = new Question();
        BeanUtils.copyProperties(questionEditRequest, question);

        // Handle tags conversion
        List<String> tags = questionEditRequest.getTags();
        if (tags != null) {
            question.setTags(JSONUtil.toJsonStr(tags));
        }

        return question;
    }

    // Note: All CRUD methods are inherited from BaseController
    // - addEntity (mapped to /add)
    // - deleteEntity (mapped to /delete)
    // - updateEntity (mapped to /update)
    // - editEntity (mapped to /edit)
    // - getVOById (mapped to /get/vo)
    // - listByPage (mapped to /list/page)
    // - listVOByPage (mapped to /list/page/vo)
    // - listMyVOByPage (mapped to /my/list/page/vo)

    /**
     * Delete question with admin role requirement
     */
    @Override
    @PostMapping("/delete")
    @AuthCheck(mustRole = UserConstant.ADMIN_ROLE)
    public BaseResponse<Boolean> deleteEntity(@RequestBody DeleteRequest deleteRequest, HttpServletRequest request) {
        return super.deleteEntity(deleteRequest, request);
    }

    /**
     * Edit question with admin role requirement
     */
    @Override
    @PostMapping("/edit")
    @AuthCheck(mustRole = UserConstant.ADMIN_ROLE)
    public BaseResponse<Boolean> editEntity(@RequestBody QuestionEditRequest editRequest, HttpServletRequest request) {
        return super.editEntity(editRequest, request);
    }
}